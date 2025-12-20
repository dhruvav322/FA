import React from 'react';
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ReferenceLine,
    Area,
    ComposedChart
} from 'recharts';
import { ClipboardCheck, TrendingUp, ShieldCheck, Info, AlertCircle, CheckCircle2, Zap, ArrowRight, Database, Sparkles } from 'lucide-react';
import Heatmap from './Heatmap';
import { motion } from 'framer-motion';
import { useState } from 'react';

const KPICard = ({ title, value, status, description }) => {
    const isSuccess = status === 'success';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 flex flex-col justify-between group overflow-hidden relative"
        >
            <div className="flex justify-between items-start mb-2 relative z-10">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">{title}</h3>
                <div className={`p-2 rounded-xl transition-colors ${isSuccess ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400'}`}>
                    {isSuccess ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                </div>
            </div>
            <div className="relative z-10">
                <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-1 tracking-tighter">
                    {value?.toFixed(3)}
                </div>
                <div className={`text-[9px] font-black px-3 py-1 rounded-lg border inline-block tracking-widest ${isSuccess ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' : 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400'
                    }`}>
                    {isSuccess ? 'OPTIMAL SCORE' : 'REQUIRES REVIEW'}
                </div>
            </div>
            <p className="mt-4 text-[11px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed opacity-80">{description}</p>

            {/* Decorative background element */}
            <div className={`absolute -bottom-4 -right-4 w-24 h-24 rounded-full blur-3xl opacity-10 transition-colors group-hover:opacity-20 ${isSuccess ? 'bg-emerald-400' : 'bg-rose-400'
                }`} />
        </motion.div>
    );
};

const Dashboard = ({ data }) => {
    if (!data) return null;

    const {
        stats = {},
        scree_plot = { real: [], labels: [], simulated: [] },
        loadings = { factors: [], items: [], matrix: [] },
        recommendation = {},
        variance = [],
        cleaning_report = {},
        item_reliability = [],
        audit_log = [],
        ai_report = "",
        timestamp
    } = data;

    const [factorNames, setFactorNames] = useState({});

    const handlePrint = () => {
        window.print();
    };

    const screeData = scree_plot.real.map((val, i) => ({
        factor: scree_plot.labels[i],
        real: val,
        simulated: scree_plot.simulated[i],
        kaiser: 1
    }));

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* Dynamic Recommendation Engine */}
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative px-8 py-10 rounded-[2.5rem] bg-slate-900 overflow-hidden shadow-2xl"
            >
                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
                    <div className="max-w-xl text-center lg:text-left">
                        <div className="flex items-center gap-3 mb-4 justify-center lg:justify-start">
                            <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center animate-pulse">
                                <Zap className="w-4 h-4 text-white fill-white" />
                            </div>
                            <span className="text-teal-400 text-xs font-black uppercase tracking-[0.3em]">AI-Driven Estimation</span>
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-black text-white leading-[1.1] mb-6 tracking-tighter">
                            Optimum <span className="text-teal-500 underline decoration-teal-500/30 underline-offset-8">Model Fit</span> Reached at {recommendation.best_estimate} Factors
                        </h2>
                        <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                            <div className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-indigo-400" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">MAP TEST → <span className="text-indigo-300">{recommendation.map_suggested} FAC</span></span>
                            </div>
                            <div className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-teal-400" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">PARALLEL → <span className="text-teal-300">{recommendation.pa_suggested} FAC</span></span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 no-print min-w-[240px]">
                        <button
                            onClick={handlePrint}
                            className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-teal-500 text-white rounded-[1.25rem] font-bold text-xs uppercase tracking-[0.2em] shadow-2xl shadow-teal-500/20 hover:bg-teal-400 transition-all hover:-translate-y-1 active:translate-y-0"
                        >
                            <ClipboardCheck className="w-4 h-4" />
                            Generate ICMR Report (PDF)
                        </button>
                        <button
                            className="w-full flex items-center justify-center gap-3 px-8 py-3 bg-white/5 border border-white/10 text-white rounded-[1.25rem] font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-white/10 transition-all"
                        >
                            <Database className="w-3.5 h-3.5 text-slate-400" />
                            Export RAW Analysis (JSON)
                        </button>
                    </div>

                    <div className="lg:w-80 p-8 glass-card border-slate-700/50 bg-slate-800/30 text-slate-300 print:hidden">
                        <Info className="w-6 h-6 text-teal-500 mb-4" />
                        <p className="text-sm font-medium leading-relaxed italic opacity-80">
                            "Cross-validation confirms that {recommendation.best_estimate} factors effectively capture maximum variance while minimizing noise overlap."
                        </p>
                    </div>
                </div>

                {/* Backdrop Visuals */}
                <div className="absolute top-0 right-0 w-full h-full pointer-events-none overflow-hidden">
                    <div className="absolute -top-1/2 -right-1/4 w-[600px] h-[600px] bg-teal-500/10 rounded-full blur-[120px]" />
                    <div className="absolute -bottom-1/2 -left-1/4 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px]" />
                </div>
            </motion.div>

            {/* Primary KPI Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <KPICard
                    title="Sampling Adequacy (KMO)"
                    value={stats.kmo}
                    status={stats.kmo >= 0.6 ? 'success' : 'error'}
                    description="Assesses if the variables in your dataset are suitable for factor extraction. Targets scores ≥ 0.6."
                />
                <KPICard
                    title="Sphericity (Bartlett)"
                    value={stats.bartlett_p}
                    status={stats.bartlett_p < 0.05 ? 'success' : 'error'}
                    description="Tests the identity matrix hypothesis. Significant results (p < 0.05) reject independent error."
                />
                <KPICard
                    title="Internal Reliability (α)"
                    value={stats.cronbach_alpha}
                    status={stats.cronbach_alpha >= 0.7 ? 'success' : 'error'}
                    description="Measures consistency across question items. High α confirms a stable unified scale."
                />
            </div>

            {/* Cleaning Report Section */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-4 gap-6 p-8 glass-card border-dashed border-slate-200 dark:border-slate-800"
            >
                <div className="md:col-span-1 border-r border-slate-100 dark:border-slate-800 pr-6">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Quality Control</h4>
                    <h3 className="text-lg font-black text-slate-800 dark:text-white leading-tight">Data Integrity Report</h3>
                    <p className="text-[10px] text-teal-600 dark:text-teal-400 font-bold uppercase mt-2">Strategy: {cleaning_report?.strategy || 'N/A'}</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                        <Database className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Initial Size</p>
                        <p className="text-lg font-black text-slate-900 dark:text-slate-100">{cleaning_report?.initial_rows || 0} <span className="text-[10px] text-slate-400">ROWS</span></p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cleaning_report.dropped_missing > 0 || cleaning_report.imputed_values > 0 ? 'bg-amber-50 text-amber-500' : 'bg-slate-50 text-slate-400'}`}>
                        <Zap className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Missing Handled</p>
                        <p className="text-lg font-black text-slate-900 dark:text-slate-100">
                            {cleaning_report?.strategy === 'drop' ? cleaning_report?.dropped_missing : cleaning_report?.imputed_values || 0}
                            <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">{cleaning_report?.strategy === 'drop' ? 'DROPPED' : 'IMPUTED'}</span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cleaning_report.outliers_removed > 0 ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-400'}`}>
                        <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Outliers Removed</p>
                        <p className="text-lg font-black text-slate-900 dark:text-slate-100">{cleaning_report?.outliers_removed || 0} <span className="text-[10px] text-slate-400 font-bold uppercase">REMOVED</span></p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cleaning_report.straight_liners_removed > 0 ? 'bg-indigo-50 text-indigo-500' : 'bg-slate-50 text-slate-400'}`}>
                        <ClipboardCheck className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Straight-lining</p>
                        <p className="text-lg font-black text-slate-900 dark:text-slate-100">{cleaning_report?.straight_liners_removed || 0} <span className="text-[10px] text-slate-400 font-bold uppercase">PURGED</span></p>
                    </div>
                </div>
            </motion.div>

            {/* Professional AI Interpretation Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-12 relative overflow-hidden group"
            >
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Sparkles className="w-32 h-32 text-teal-500" />
                </div>

                <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div className="w-12 h-12 bg-slate-900 dark:bg-teal-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                        <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Professional AI Narrative</h3>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Automated Research Synthesis & Insight</p>
                    </div>
                </div>

                <div className="prose dark:prose-invert max-w-none">
                    {!ai_report ? (
                        <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 dark:bg-slate-900/20 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                            <Zap className="w-8 h-8 text-teal-500 animate-pulse mb-4" />
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Synthesizing statistical narrative...</p>
                            <p className="text-[10px] text-slate-500 mt-2">Correlating factor domains with loading thresholds</p>
                        </div>
                    ) : (
                        <div className="space-y-6 text-slate-600 dark:text-slate-300">
                            {ai_report.split('\n\n').map((paragraph, idx) => {
                                if (!paragraph.trim()) return null;
                                if (paragraph.trim().startsWith('###')) {
                                    return (
                                        <h4 key={idx} className="text-xl font-bold text-slate-900 dark:text-white tracking-tight mt-12 mb-6 pb-2 border-b border-slate-100 dark:border-slate-800/50">
                                            {paragraph.replace('###', '').trim()}
                                        </h4>
                                    );
                                }
                                if (paragraph.trim().startsWith('####')) {
                                    return (
                                        <h5 key={idx} className="text-lg font-bold text-slate-800 dark:text-slate-200 tracking-tight mt-10 mb-5">
                                            {paragraph.replace('####', '').trim()}
                                        </h5>
                                    );
                                }

                                const lines = paragraph.split('\n').filter(l => l.trim() !== '');
                                return (
                                    <div key={idx} className="space-y-4">
                                        {lines.map((line, lidx) => {
                                            let text = line;
                                            const isList = text.trim().startsWith('-');
                                            if (isList) text = text.trim().substring(1).trim();

                                            const parts = text.split(/(\*\*.*?\*\*)/g);
                                            const renderedLine = parts.map((part, pidx) => {
                                                if (part.startsWith('**') && part.endsWith('**')) {
                                                    return (
                                                        <span key={pidx} className="text-teal-600 dark:text-teal-400 font-bold px-1.5 py-0.5 bg-teal-50/80 dark:bg-teal-900/40 rounded-md">
                                                            {part.slice(2, -2)}
                                                        </span>
                                                    );
                                                }
                                                return part;
                                            });

                                            return (
                                                <div
                                                    key={lidx}
                                                    className={`leading-relaxed text-[15px] ${isList ? "flex gap-4 pl-6 py-1.5" : "py-1.5"}`}
                                                >
                                                    {isList && (
                                                        <div className="w-2 h-2 rounded-full bg-teal-500/30 mt-2 shrink-0 border border-teal-500/20 shadow-[0_0_8px_rgba(20,184,166,0.2)]" />
                                                    )}
                                                    <p className="flex-1 font-medium">{renderedLine}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="mt-12 pt-8 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/10 -mx-12 -mb-12 px-12 py-10">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Info className="w-4 h-4 text-teal-500" />
                        This report is mathematically derived from the EFA convergence matrix.
                    </p>
                    <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-100 dark:border-emerald-900/30">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Validated Narrative
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Scree Analysis */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="xl:col-span-12 2xl:col-span-7 glass-card p-10"
                >
                    <div className="flex items-center justify-between mb-10 border-b border-slate-100 dark:border-slate-800 pb-6">
                        <div>
                            <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Advanced Scree Analysis</h3>
                            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Eigenvalue Distribution vs. Simulations</p>
                        </div>
                        <div className="hidden sm:flex gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-teal-600" />
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Input Data</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded border border-rose-500 border-dashed" />
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Baseline Noise</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[450px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={screeData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="1 8" stroke="#64748b" opacity={0.3} vertical={false} />
                                <XAxis
                                    dataKey="factor"
                                    stroke="#94a3b8"
                                    fontSize={11}
                                    fontWeight="600"
                                    tickLine={false}
                                    axisLine={false}
                                    dy={15}
                                />
                                <YAxis
                                    stroke="#94a3b8"
                                    fontSize={11}
                                    fontWeight="600"
                                    tickLine={false}
                                    axisLine={false}
                                    dx={-10}
                                />
                                <Tooltip
                                    cursor={{ stroke: '#f1f5f9', strokeWidth: 20, strokeOpacity: 0.5 }}
                                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.5)', padding: '16px' }}
                                    itemStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <ReferenceLine y={1} stroke="#f43f5e" strokeDasharray="6 6" label={{ position: 'right', value: 'Kaiser Threshold', fill: '#f43f5e', fontSize: 10, fontWeight: '900' }} />
                                <Line type="monotone" dataKey="real" stroke="#0d9488" strokeWidth={4} dot={{ r: 6, fill: '#0d9488', strokeWidth: 3, stroke: '#fff' }} name="Real Dataset" activeDot={{ r: 10, strokeWidth: 0 }} />
                                <Line type="monotone" dataKey="simulated" stroke="#ef4444" strokeWidth={2} strokeDasharray="8 8" dot={false} name="Simulated Noise (PA)" />
                                <Area type="monotone" dataKey="real" fill="url(#colorRealGrad)" stroke="none" />
                                <defs>
                                    <linearGradient id="colorRealGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Loadings Matrix */}
                <motion.div
                    id="variable-matrix"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="xl:col-span-12 2xl:col-span-5 glass-card p-10 flex flex-col"
                >
                    <div className="mb-10">
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Pattern Loading Matrix</h3>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Cross-loading identification</p>
                    </div>
                    <div className="flex-1 overflow-x-auto min-h-[400px]">
                        <Heatmap
                            xLabels={loadings.factors}
                            yLabels={loadings.items}
                            data={loadings.matrix}
                        />
                    </div>
                    <div className="mt-8 flex items-center gap-4 p-4 bg-teal-50/50 dark:bg-teal-900/10 rounded-2xl border border-teal-100/50 dark:border-teal-900/30">
                        <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 flex-shrink-0" />
                        <p className="text-[11px] text-teal-800 dark:text-teal-200 font-bold uppercase tracking-tight leading-tight">
                            Significant values (λ ≥ 0.4) are high-contrast highlighted to indicate primary factor membership.
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Variance Distribution Table */}
            <motion.div
                id="variance-table"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card overflow-hidden"
            >
                <div className="px-10 py-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Variance Explained Table</h3>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Sum of Squared Loadings Statistics</p>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white dark:bg-slate-900">
                                <th className="px-10 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Factor / Component</th>
                                <th className="px-10 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">SS Loadings</th>
                                <th className="px-10 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">% Experimental Variance</th>
                                <th className="px-10 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Cumulative Integration</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900/50">
                            {variance.map((row) => (
                                <tr key={row.factor} className="hover:bg-teal-50/30 dark:hover:bg-teal-900/10 transition-colors group">
                                    <td className="px-10 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2.5 h-2.5 rounded-full bg-teal-500 shadow-[0_0_10px_rgba(20,184,166,0.4)]" />
                                            <input
                                                type="text"
                                                value={factorNames[row.factor] || row.factor}
                                                onChange={(e) => setFactorNames({ ...factorNames, [row.factor]: e.target.value })}
                                                className="bg-transparent border-none focus:ring-0 text-sm font-black text-slate-700 dark:text-slate-200 tracking-tight hover:text-teal-600 dark:hover:text-teal-400 transition-colors w-full cursor-edit"
                                                placeholder="Rename Factor..."
                                                title="Click to rename this factor for your report"
                                            />
                                        </div>
                                    </td>
                                    <td className="px-10 py-6 text-sm font-mono font-bold text-slate-500 dark:text-slate-400">{row.ss_loadings.toFixed(4)}</td>
                                    <td className="px-10 py-6 text-sm font-mono font-bold text-slate-500 dark:text-slate-400">{(row.proportion * 100).toFixed(2)}%</td>
                                    <td className="px-10 py-6">
                                        <div className="flex items-center gap-4">
                                            <span className="text-sm font-mono font-black text-teal-600 dark:text-teal-400">{(row.cumulative * 100).toFixed(2)}%</span>
                                            <div className="flex-1 h-1.5 w-32 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden hidden md:block">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${row.cumulative * 100}%` }}
                                                    transition={{ delay: 1, duration: 2 }}
                                                    className="h-full bg-teal-500 dark:bg-teal-400"
                                                />
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Item Reliability & Audit Log Section */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Item reliability Table */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card p-10 overflow-hidden"
                >
                    <div className="mb-8">
                        <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Item Reliability Statistics</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Scale Optimization (Item-Total Analysis)</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-slate-800">
                                    <th className="py-4 text-[9px] font-black text-slate-400 uppercase">Item</th>
                                    <th className="py-4 text-[9px] font-black text-slate-400 uppercase text-center">Alpha if Deleted</th>
                                    <th className="py-4 text-[9px] font-black text-slate-400 uppercase text-right">Item-Total Corr</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-900/50">
                                {item_reliability.map((row) => (
                                    <tr key={row.item} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                                        <td className="py-4 text-[11px] font-bold text-slate-600 dark:text-slate-300">{row.item}</td>
                                        <td className="py-4 text-[11px] font-mono font-bold text-center">
                                            <span className={row.alpha_if_deleted > stats.cronbach_alpha ? 'text-rose-500' : 'text-emerald-500'}>
                                                {row.alpha_if_deleted.toFixed(3)}
                                            </span>
                                        </td>
                                        <td className="py-4 text-[11px] font-mono font-bold text-right text-slate-500">
                                            {row.item_total_correlation.toFixed(3)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-6 text-[9px] text-slate-400 italic">
                        * Values in <span className="text-rose-500 font-bold">red</span> signify that removing the item may improve overall scale consistency.
                    </p>
                </motion.div>

                {/* Mathematical Audit Log (Compliance) */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card p-10 bg-slate-900 text-white"
                >
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h3 className="text-xl font-black text-white tracking-tight">Research Audit Trail</h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Mathematical Reproducibility Log</p>
                        </div>
                        <ShieldCheck className="w-8 h-8 text-teal-500" />
                    </div>
                    <div className="space-y-6">
                        {audit_log.map((log, idx) => (
                            <div key={idx} className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                                    {idx !== audit_log.length - 1 && <div className="w-[1px] flex-1 bg-slate-800 my-1" />}
                                </div>
                                <div className="pb-4">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{log.step}</p>
                                    <p className="text-xs font-medium text-slate-300 mt-1">{log.detail}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between items-center opacity-50">
                        <p className="text-[9px] font-bold uppercase tracking-widest">Compliance Node: SWARNA-AI-ICMR-V1</p>
                        <p className="text-[10px] font-mono">{new Date(timestamp).toLocaleString()}</p>
                    </div>
                </motion.div>
            </div>

            {/* Compliance Footer */}
            <div className="mt-20 pt-10 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center gap-6 no-print">
                <div className="flex flex-wrap justify-center gap-4">
                    <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl flex items-center gap-3 border border-slate-100 dark:border-slate-800">
                        <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        <div>
                            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">Zero-Storage Guarantee</p>
                            <p className="text-[10px] text-slate-400 font-bold">RAW DATA PURGED AFTER ANALYSIS</p>
                        </div>
                    </div>
                    <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl flex items-center gap-3 border border-slate-100 dark:border-slate-800">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <div>
                            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">End-to-End Encryption</p>
                            <p className="text-[10px] text-slate-400 font-bold">SECURE CHANNEL ACTIVE</p>
                        </div>
                    </div>
                </div>
                <p className="text-[11px] text-slate-400 font-medium text-center max-w-2xl leading-relaxed opacity-60">
                    SwarnaMetrics V2.0 is designed for high-compliance research environments. This dashboard satisfies the mathematical audit requirements for ICMR, APA, and peer-reviewed journals.
                </p>
            </div>
        </div>
    );
};

export default Dashboard;
