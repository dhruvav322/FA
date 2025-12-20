import React, { useState } from 'react';
import axios from 'axios';
import {
  QueryClient,
  QueryClientProvider,
  useMutation
} from '@tanstack/react-query';
import {
  Settings2,
  Activity,
  LayoutDashboard,
  ChevronRight,
  Loader2,
  Github,
  Database,
  Search,
  History,
  Info,
  Layers,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import Upload from './components/Upload';
import Dashboard from './components/Dashboard';

const queryClient = new QueryClient();

function SwarnaMetricsApp() {
  const [dataPayload, setDataPayload] = useState(null);
  const [rotation, setRotation] = useState('promax');
  const [nFactors, setNFactors] = useState(0);
  const [theme, setTheme] = useState('light');
  const [imputationStrategy, setImputationStrategy] = useState('drop');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const analyzeMutation = useMutation({
    mutationFn: async ({ file, rotation, nFactors, selectedColumns }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('rotation', rotation);
      formData.append('n_factors', nFactors);
      formData.append('selected_columns', JSON.stringify(selectedColumns));
      formData.append('imputation_strategy', imputationStrategy);

      const response = await axios.post('/api/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    }
  });

  const handleRunAnalysis = () => {
    if (dataPayload) {
      analyzeMutation.mutate({
        ...dataPayload,
        rotation,
        nFactors,
        imputationStrategy
      });
    }
  };

  return (
    <div className={`flex h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 overflow-hidden font-sans selection:bg-teal-100 selection:text-teal-900 transition-colors duration-500`}>
      {/* Sidebar - Premium Research Navigation */}
      <aside className="w-80 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col z-20 shadow-[20px_0_40px_rgba(0,0,0,0.01)] transition-colors duration-500">
        <div className="p-8 flex items-center justify-between border-b border-slate-50 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.6, ease: "circOut" }}
              className="w-11 h-11 bg-slate-900 dark:bg-teal-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-slate-900/20 text-white"
            >
              <Activity className="w-6 h-6 text-teal-400 dark:text-white" />
            </motion.div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-slate-900 dark:text-white uppercase leading-none">Swarna<span className="text-teal-600 dark:text-teal-400">Metrics</span></h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Research Engine v1.0</p>
            </div>
          </div>
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-400 hover:text-teal-500 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-teal-400" />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
          {/* Section: Configuration */}
          <div className="space-y-6">
            <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-4">Core Model Config</h3>

            <div className="space-y-3">
              <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-2">
                <Settings2 className="w-3.5 h-3.5 text-teal-500" />
                Rotation Strategy
              </label>
              <select
                value={rotation}
                onChange={(e) => setRotation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 focus:ring-4 ring-teal-500/5 outline-none transition-all cursor-pointer hover:bg-slate-100/50 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%2394A3B8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22/%3E%3C/svg%3E')] bg-[length:20px_20px] bg-[right_12px_center] bg-no-repeat"
              >
                <option value="promax">Promax (Oblique)</option>
                <option value="varimax">Varimax (Orthogonal)</option>
                <option value="oblimin">Quartimin / Oblimin</option>
              </select>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-teal-500" />
                  Factor Extraction
                </label>
                <motion.span
                  layout
                  className="text-[10px] px-3 py-1 bg-teal-600 text-white rounded-full font-black tracking-widest shadow-lg shadow-teal-500/20"
                >
                  {nFactors === 0 ? "AUTO-ESTIMATE" : `${nFactors} FACTORS`}
                </motion.span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={nFactors}
                onChange={(e) => setNFactors(parseInt(e.target.value))}
                className="w-full accent-teal-500"
              />
              <div className="flex justify-between text-[8px] text-slate-400 font-black uppercase tracking-[0.2em]">
                <span>Automated</span>
                <span>Max Capacity</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-teal-500" />
                Cleaning Strategy
              </label>
              <select
                value={imputationStrategy}
                onChange={(e) => setImputationStrategy(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-4 ring-teal-500/5 outline-none transition-all cursor-pointer hover:bg-slate-100/50 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%2394A3B8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22/%3E%3C/svg%3E')] bg-[length:20px_20px] bg-[right_12px_center] bg-no-repeat"
              >
                <option value="drop">Listwise Deletion (Drop)</option>
                <option value="mean">Mean Imputation</option>
                <option value="median">Median Imputation</option>
              </select>
              <p className="text-[9px] text-slate-400 font-bold leading-relaxed px-1">
                * Outlier detection (Z {">"} 3) is applied automatically after imputation.
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-50 dark:border-slate-800">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRunAnalysis}
              disabled={!dataPayload || analyzeMutation.isPending}
              className="w-full py-4 bg-slate-900 dark:bg-teal-600 text-white rounded-[1.25rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-black dark:hover:bg-teal-500 transition-all shadow-2xl shadow-slate-900/20 dark:shadow-teal-500/20 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed group relative overflow-hidden"
            >
              {analyzeMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-teal-400 group-hover:rotate-12 transition-transform" />
                  Generate Reports
                </>
              )}
            </motion.button>
          </div>

          <div className="space-y-1">
            <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-4">Operations</h3>
            <div
              onClick={() => document.getElementById('variable-matrix')?.scrollIntoView({ behavior: 'smooth' })}
              className="p-4 rounded-2xl hover:bg-slate-50 flex items-center gap-3 text-slate-500 cursor-pointer group transition-all"
            >
              <Search className="w-4 h-4 group-hover:text-teal-600" />
              <span className="text-[11px] font-black uppercase tracking-wider group-hover:text-slate-900">Variable Matrix</span>
            </div>
            <div
              onClick={() => document.getElementById('variance-table')?.scrollIntoView({ behavior: 'smooth' })}
              className="p-4 rounded-2xl hover:bg-slate-50 flex items-center gap-3 text-slate-500 cursor-pointer group transition-all"
            >
              <History className="w-4 h-4 group-hover:text-teal-600" />
              <span className="text-[11px] font-black uppercase tracking-wider group-hover:text-slate-900">Archive & History</span>
            </div>
          </div>
        </div>

        <div className="p-8 bg-slate-50/50 dark:bg-slate-800/20 border-t border-slate-50 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <img src="https://ui-avatars.com/api/?name=ICMR+Lead&background=0f172a&color=fff&bold=true" className="w-10 h-10 rounded-2xl border-2 border-white dark:border-slate-800 shadow-sm" alt="Avatar" />
            <div>
              <p className="text-xs font-black text-slate-900 dark:text-white">Research Principal</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ICMR ADMIN NODE</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Primary Analytics Surface */}
      <main className="flex-1 overflow-y-auto px-12 py-10 relative custom-scrollbar">
        <header className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-3 text-slate-300 dark:text-slate-600 text-[10px] font-black uppercase tracking-[0.4em]">
            <LayoutDashboard className="w-4 h-4 text-teal-600" />
            Validation Suite / <span className="text-slate-900 dark:text-white">Core Extraction</span>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-black text-slate-900 dark:text-slate-100 uppercase">System Active</span>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">LATENCY: 42MS</p>
            </div>
            <div className="h-10 w-[1px] bg-slate-100 dark:bg-slate-800" />
            <Github className="w-5 h-5 text-slate-300 dark:text-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer" />
          </div>
        </header>

        <AnimatePresence mode="wait">
          {!dataPayload ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Upload
                onDataSelected={setDataPayload}
                onReset={() => analyzeMutation.reset()}
              />
            </motion.div>
          ) : (
            <motion.div
              key="analytics"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {analyzeMutation.isSuccess ? (
                <Dashboard data={analyzeMutation.data} />
              ) : analyzeMutation.isPending ? (
                <div className="h-[60vh] flex flex-col items-center justify-center space-y-8 text-center">
                  <div className="relative w-32 h-32">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                      className="absolute inset-0 border-t-4 border-teal-500 rounded-full"
                    />
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                      className="absolute inset-4 border-t-4 border-slate-200 rounded-full"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Database className="w-8 h-8 text-slate-900 dark:text-teal-400" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Decomposing Matrix...</h3>
                    <p className="text-slate-400 dark:text-slate-500 text-sm font-medium max-w-sm mt-3 leading-relaxed">
                      Calculating Parallel Simulations and Velicer's MAP coefficients for optimal factor extraction.
                    </p>
                  </div>
                </div>
              ) : analyzeMutation.isError ? (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/30 p-12 rounded-[3rem] text-center max-w-xl mx-auto mt-20 shadow-2xl shadow-rose-500/5"
                >
                  <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-3xl flex items-center justify-center mx-auto mb-8 animate-bounce">
                    <Activity className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">Computational Bottleneck</h3>
                  <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mb-8 leading-relaxed">
                    {analyzeMutation.error.response?.data?.detail || analyzeMutation.error.message}
                  </p>
                  <button
                    onClick={() => setDataPayload(null)}
                    className="px-10 py-4 bg-slate-900 dark:bg-rose-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/20"
                  >
                    Reset Pipeline
                  </button>
                </motion.div>
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-teal-50 dark:border-teal-900/20 p-20 rounded-[4rem] flex flex-col items-center justify-center text-center shadow-2xl shadow-teal-500/5">
                  <div className="w-24 h-24 bg-teal-50 dark:bg-teal-900/20 rounded-[2.5rem] flex items-center justify-center mb-10 border border-teal-100/50">
                    <Sparkles className="w-10 h-10 text-teal-600" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-4">Dataset Primed</h2>
                  <p className="text-slate-400 dark:text-slate-500 font-medium text-sm max-w-sm mb-12 leading-relaxed">
                    Hardware buffers allocated for {dataPayload.selectedColumns.length} variables. Ready to initiate multidimensional extraction.
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.05, translateY: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRunAnalysis}
                    className="px-12 py-5 bg-teal-600 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-teal-600/30 hover:bg-teal-700 transition-all font-mono"
                  >
                    🚀 Launch Analysis
                  </motion.button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SwarnaMetricsApp />
    </QueryClientProvider>
  );
}
