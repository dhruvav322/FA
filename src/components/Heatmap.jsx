import React from 'react';
import { motion } from 'framer-motion';

const Heatmap = ({ xLabels, yLabels, data }) => {
    return (
        <div className="flex flex-col h-full">
            {/* X Headers */}
            <div className="flex mb-2">
                <div className="w-32 flex-shrink-0" /> {/* Spacer for Y labels */}
                <div className="flex flex-1 justify-around">
                    {xLabels.map((label, i) => (
                        <div key={i} className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-tighter text-center w-full truncate px-1">
                            {label}
                        </div>
                    ))}
                </div>
            </div>

            {/* Grid Rows */}
            <div className="flex-1 space-y-1">
                {yLabels.map((yLabel, i) => (
                    <div key={i} className="flex items-center group">
                        {/* Y Label */}
                        <div className="w-32 flex-shrink-0 text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate pr-3 text-right uppercase tracking-tighter py-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                            {yLabel}
                        </div>

                        {/* Cells */}
                        <div className="flex flex-1 gap-1">
                            {data[i].map((value, j) => {
                                const absVal = Math.abs(value);
                                const isSignificant = absVal >= 0.4;

                                return (
                                    <motion.div
                                        key={`${i}-${j}`}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: (i * 0.02) + (j * 0.05) }}
                                        className="relative flex-1 group/cell h-9"
                                    >
                                        <div
                                            className={`w-full h-full flex items-center justify-center rounded-md border text-[10px] font-mono transition-all duration-300 ${isSignificant
                                                ? 'bg-teal-600 border-teal-500 text-white shadow-sm ring-2 ring-teal-500/10'
                                                : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-600 hover:border-slate-300 dark:hover:border-slate-700'
                                                }`}
                                            style={{
                                                backgroundColor: isSignificant ? `rgba(13, 148, 136, ${absVal})` : 'transparent',
                                                opacity: isSignificant ? 1 : 0.6 + (absVal * 0.4)
                                            }}
                                        >
                                            {value.toFixed(2)}
                                        </div>

                                        {/* Tooltip */}
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 dark:bg-teal-600 text-white text-[10px] rounded opacity-0 group-hover/cell:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                                            {yLabel} → {xLabels[j]}: {value.toFixed(4)}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Heatmap;
