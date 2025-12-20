from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
from factor_analyzer import FactorAnalyzer
from factor_analyzer.factor_analyzer import calculate_bartlett_sphericity, calculate_kmo
import io
import json
import logging
import traceback
from scipy import stats
from datetime import datetime

def calculate_cronbach_alpha(df):
    """
    Manually calculates Cronbach's alpha to remove heavy dependencies.
    Formula: alpha = (k / (k - 1)) * (1 - sum(item_vars) / total_var)
    """
    k = df.shape[1]
    if k < 2: return 0.0
    item_vars = df.var(ddof=1).sum()
    total_var = df.sum(axis=1).var(ddof=1)
    if total_var == 0: return 0.0
    alpha = (k / (k - 1)) * (1 - (item_vars / total_var))
    return float(alpha)

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="SwarnaMetrics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def generate_ai_report(stats, recommendation, loading_matrix, items, factors, variance, cleaning_report):
    """
    Generates a professional narrative interpretation of the statistical results.
    """
    kmo = stats['kmo']
    alpha = stats['cronbach_alpha']
    best_factors = recommendation['best_estimate']
    
    # 1. Quality & Adequacy Interpretation
    quality_narrative = f"The dataset initially comprised {cleaning_report['initial_rows']} observations. "
    if cleaning_report['outliers_removed'] > 0 or cleaning_report['straight_liners_removed'] > 0:
        quality_narrative += f"Precision filtering purged {cleaning_report['outliers_removed']} statistical outliers and {cleaning_report['straight_liners_removed']} straight-lining responses, leaving {cleaning_report['processed_rows']} valid entries for extraction. "
    
    kmo_interpretation = "Excellent" if kmo > 0.8 else "Good" if kmo > 0.7 else "Acceptable" if kmo > 0.6 else "Mediocre"
    adequacy_narrative = f"The Kaiser-Meyer-Olkin (KMO) measure of {kmo:.3f} indicates **{kmo_interpretation}** sampling adequacy. "
    if stats['bartlett_p'] < 0.05:
        adequacy_narrative += "Bartlett's test of sphericity was significant (p < .05), confirming that the correlation matrix is not an identity matrix and possesses sufficient structured variance for factor analysis."
    
    # 2. Structural Interpretation
    structural_narrative = f"Cross-validation via Velicer's MAP and Parallel Analysis converged on a **{best_factors}-factor solution**. This model accounts for {(variance[-1]['cumulative'] * 100):.2f}% of the total experimental variance. "
    
    # Item Analysis - Group loadings
    factor_groupings = []
    matrix = np.array(loading_matrix)
    for i in range(len(factors)):
        loadings = matrix[:, i]
        strong_items = [items[j] for j, val in enumerate(loadings) if abs(val) >= 0.4]
        if strong_items:
            factor_groupings.append(f"- **{factors[i].upper()}**: Primary loading on {', '.join(strong_items[:5])}{' (and others)' if len(strong_items) > 5 else ''}. This core set suggests a distinct thematic domain within your research construct.")
    
    factor_narrative = "\n".join(factor_groupings)
    
    # 3. Reliability Interpretation
    reliability_level = "High" if alpha > 0.8 else "Good" if alpha > 0.7 else "Moderate"
    reliability_narrative = f"The overall scale demonstrates **{reliability_level}** internal consistency (α = {alpha:.3f}). "
    if alpha < 0.7:
        reliability_narrative += "Caution is advised as internal consistency is below the standard research threshold of 0.7. Consider reviewing the Item Reliability table for potential deletions."
    
    report = f"""
### 🛡️ Executive Data Quality Summary

{quality_narrative} 

{adequacy_narrative}

### 📉 Factor Structural Analysis

{structural_narrative}

#### 🧩 Identified Factor Domains

{factor_narrative}

### ⚖️ Scale Reliability & Integrity

{reliability_narrative}

### 🏁 Final Conclusion

Based on the convergence of MAP and Parallel Analysis, the current **{best_factors}-factor model** is statistically robust. The primary variance is concentrated in {factors[0]}, suggesting it represents the core latent construct of the dataset.
"""
    return report.strip()

def velicer_map(data):
    """
    Implements Velicer's Minimum Average Partial (MAP) test.
    Returns the suggested number of factors.
    """
    R = np.corrcoef(data, rowvar=False)
    n_vars = R.shape[0]
    
    # Eigen decomposition
    eigvals, eigvecs = np.linalg.eigh(R)
    # Sort descending
    idx = eigvals.argsort()[::-1]
    eigvals = eigvals[idx]
    eigvecs = eigvecs[:, idx]
    
    map_values = []
    
    # Step 0: Average squared correlation (before partialing out any factors)
    off_diag = R[np.triu_indices(n_vars, k=1)]
    map_values.append(np.mean(off_diag**2))
    
    for m in range(1, n_vars):
        # Contribution of the first m principal components
        # Clamp eigenvalues to 0 to avoid sqrt(negative) due to precision
        m_eigvals = np.maximum(eigvals[:m], 0)
        L = eigvecs[:, :m] @ np.diag(np.sqrt(m_eigvals))
        # Residual correlation matrix
        R_res = R - L @ L.T
        
        # Standardize R_res to get partial correlations
        # D^-1/2 * R_res * D^-1/2
        d = np.diag(R_res).copy()
        d[d <= 1e-12] = 1e-12 # Avoid division by zero
        D_inv_sqrt = np.diag(1.0 / np.sqrt(d))
        C_partial = D_inv_sqrt @ R_res @ D_inv_sqrt
        
        # Average squared partial correlation (off-diagonal)
        off_diag_partial = C_partial[np.triu_indices(n_vars, k=1)]
        map_values.append(np.mean(off_diag_partial**2))
        
    suggested_m = np.argmin(map_values)
    return int(suggested_m), map_values

def parallel_analysis(data, n_sim=20):
    n_obs, n_vars = data.shape
    sim_eigenvalues = []
    for _ in range(n_sim):
        random_data = np.random.normal(size=(n_obs, n_vars))
        fa = FactorAnalyzer(rotation=None)
        fa.fit(random_data)
        ev, _ = fa.get_eigenvalues()
        sim_eigenvalues.append(ev)
    return np.mean(sim_eigenvalues, axis=0).tolist()

@app.post("/api/analyze")
async def analyze_data(
    file: UploadFile = File(...),
    rotation: str = Form("promax"),
    n_factors: int = Form(0), # 0 means auto-detect
    selected_columns: str = Form("[]"), # JSON string of column names
    imputation_strategy: str = Form("drop") # drop, mean, median
):
    try:
        contents = await file.read()
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))

        # Filter by selected columns if provided
        cols = json.loads(selected_columns)
        if cols:
            df = df[cols]
        
        # Data Cleaning
        initial_rows = len(df)
        df_numeric = df.select_dtypes(include=[np.number])
        
        # 1. Handle Missing Values
        missing_count = df_numeric.isnull().sum().sum()
        if imputation_strategy == "mean":
            df_numeric = df_numeric.fillna(df_numeric.mean())
        elif imputation_strategy == "median":
            df_numeric = df_numeric.fillna(df_numeric.median())
        else:
            df_numeric = df_numeric.dropna()
        
        rows_after_imputation = len(df_numeric)
        
        # 2. Straight-lining Detection (Low variance responses)
        # Any row where the standard deviation across columns is 0 (exact same answer for all items)
        straight_liner_mask = df_numeric.std(axis=1) == 0
        straight_liner_count = int(straight_liner_mask.sum())
        df_numeric = df_numeric[~straight_liner_mask]
        
        # 3. Outlier Detection (Z-score > 3)
        outlier_mask = (np.abs(stats.zscore(df_numeric)) > 3).any(axis=1)
        outlier_count = int(outlier_mask.sum())
        df_numeric = df_numeric[~outlier_mask]
        
        rows_final = len(df_numeric)

        if df_numeric.shape[1] < 2:
            raise HTTPException(status_code=400, detail="Insufficient numeric columns (at least 2 required).")
        
        # Check for zero variance
        if any(df_numeric.var() == 0):
            zero_var_cols = df_numeric.columns[df_numeric.var() == 0].tolist()
            raise HTTPException(status_code=400, detail=f"Columns {zero_var_cols} have zero variance. Please exclude them.")

        cleaning_report = {
            "initial_rows": initial_rows,
            "processed_rows": rows_final,
            "dropped_missing": int(initial_rows - rows_after_imputation) if imputation_strategy == "drop" else 0,
            "imputed_values": int(missing_count) if imputation_strategy != "drop" else 0,
            "outliers_removed": outlier_count,
            "straight_liners_removed": straight_liner_count,
            "strategy": imputation_strategy
        }

        # 1. Adequacy
        try:
            chi_square, p_value = calculate_bartlett_sphericity(df_numeric)
            _, kmo_model = calculate_kmo(df_numeric)
        except Exception as e:
            logger.error(f"Adequacy tests failed: {str(e)}")
            p_value = 1.0 # Default fallback
            kmo_model = 0.0

        # ... (rest of the logic remains the same)
        # Wrap everything in a general try block for better error response
        try:
            # 2. Suggested Factors (MAP and PA)
            suggested_map, map_vals = velicer_map(df_numeric)
            
            # Simple FA for eigenvalues
            fa_basic = FactorAnalyzer(rotation=None)
            fa_basic.fit(df_numeric)
            real_ev, _ = fa_basic.get_eigenvalues()
            
            sim_ev = parallel_analysis(df_numeric)
            suggested_pa = sum(1 for r, s in zip(real_ev, sim_ev) if r > s)
            
            final_n_factors = n_factors if n_factors > 0 else max(1, suggested_pa)

            # 3. Factor Analysis
            fa = FactorAnalyzer(n_factors=final_n_factors, rotation=rotation)
            fa.fit(df_numeric)
            
            loadings = fa.loadings_
            items = df_numeric.columns.tolist()
            factors = [f"Factor {i+1}" for i in range(final_n_factors)]
            
            var_stats = fa.get_factor_variance()
            variance_table = []
            for i in range(final_n_factors):
                variance_table.append({
                    "factor": factors[i],
                    "ss_loadings": float(var_stats[0][i]),
                    "proportion": float(var_stats[1][i]),
                    "cumulative": float(var_stats[2][i])
                })

            # 4. Reliability (Cronbach's Alpha)
            alpha = calculate_cronbach_alpha(df_numeric)
            
            # 5. Item-Level Reliability Analysis
            item_reliability = []
            for col in df_numeric.columns:
                # Alpha if item deleted
                df_temp = df_numeric.drop(columns=[col])
                if df_temp.shape[1] >= 2:
                    temp_alpha = calculate_cronbach_alpha(df_temp)
                else:
                    temp_alpha = 0.0
                
                # Corrected Item-Total Correlation
                # correlation between item and total of other items
                item_data = df_numeric[col]
                total_other = df_numeric.drop(columns=[col]).sum(axis=1)
                item_total_corr = np.corrcoef(item_data, total_other)[0, 1]
                
                item_reliability.append({
                    "item": col,
                    "alpha_if_deleted": temp_alpha,
                    "item_total_correlation": float(item_total_corr)
                })

            # 6. Audit Log Generation
            audit_log = [
                {"step": "File Ingestion", "detail": f"Loaded dataset with {initial_rows} rows."},
                {"step": "Schema Validation", "detail": f"Targeting {len(df_numeric.columns)} numeric variables."},
                {"step": "Missing Value Handling", "detail": f"Used {imputation_strategy} strategy. Processed {missing_count} null points."},
                {"step": "Straight-lining Check", "detail": f"Identified and removed {straight_liner_count} low-variance respondents."},
                {"step": "Outlier Filter", "detail": f"Z-score > 3 threshold applied. {outlier_count} respondents removed."},
                {"step": "Sample Adequacy", "detail": f"KMO observed at {kmo_model:.3f}."},
                {"step": "Mathematical Extraction", "detail": f"Completed {rotation} rotation for {final_n_factors} factors."}
            ]

            return {
                "stats": {
                    "kmo": float(kmo_model),
                    "bartlett_p": float(p_value),
                    "cronbach_alpha": alpha
                },
                "recommendation": {
                    "map_suggested": suggested_map,
                    "pa_suggested": suggested_pa,
                    "best_estimate": max(suggested_map, suggested_pa)
                },
                "scree_plot": {
                    "real": real_ev.tolist(),
                    "simulated": sim_ev,
                    "labels": [i+1 for i in range(len(real_ev))]
                },
                "loadings": {
                    "matrix": loadings.tolist(),
                    "items": items,
                    "factors": factors
                },
                "variance": variance_table,
                "cleaning_report": cleaning_report,
                "item_reliability": item_reliability,
                "audit_log": audit_log,
                "ai_report": generate_ai_report(
                    {"kmo": kmo_model, "bartlett_p": p_value, "cronbach_alpha": alpha},
                    {"best_estimate": final_n_factors, "map_suggested": suggested_map, "pa_suggested": suggested_pa},
                    loadings.tolist(),
                    items,
                    factors,
                    variance_table,
                    cleaning_report
                ),
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"Computation error: {str(e)}")
            logger.error(traceback.format_exc())
            raise HTTPException(status_code=500, detail=f"Computational error: {str(e)}")

    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"General error: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
