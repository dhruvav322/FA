import React, { useState, useCallback } from 'react';
import { Upload as UploadIcon, FileSpreadsheet, X, Check } from 'lucide-react';
import * as XLSX from 'xlsx';

const Upload = ({ onDataSelected, onReset }) => {
    const [file, setFile] = useState(null);
    const [columns, setColumns] = useState([]);
    const [selectedColumns, setSelectedColumns] = useState([]);
    const [isParsing, setIsParsing] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, []);

    const handleFile = async (selectedFile) => {
        if (!selectedFile) return;
        setFile(selectedFile);
        setIsParsing(true);

        const reader = new FileReader();
        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            if (json.length > 0) {
                const headers = json[0].filter(h => h != null);
                setColumns(headers);
                setSelectedColumns(headers); // Default all selected
            }
            setIsParsing(false);
        };
        reader.readAsArrayBuffer(selectedFile);
    };

    const toggleColumn = (col) => {
        setSelectedColumns(prev =>
            prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
        );
    };

    const handleConfirm = () => {
        onDataSelected({ file, selectedColumns });
    };

    return (
        <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`glass-card p-8 min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed transition-all duration-300 ${dragActive
                    ? 'border-teal-500 bg-teal-50/30 dark:bg-teal-900/10 scale-[1.01]'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
        >
            {!file ? (
                <div className="text-center group cursor-pointer w-full max-w-md">
                    <input
                        type="file"
                        id="file-input"
                        className="hidden"
                        onChange={(e) => handleFile(e.target.files[0])}
                        accept=".csv, .xlsx, .xls"
                    />
                    <label htmlFor="file-input" className="cursor-pointer flex flex-col items-center">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-colors ${dragActive ? 'bg-teal-100 dark:bg-teal-900/40' : 'bg-teal-50 dark:bg-teal-900/20 group-hover:bg-teal-100 dark:group-hover:bg-teal-900/40'
                            }`}>
                            <UploadIcon className="w-10 h-10 text-teal-600 dark:text-teal-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">
                            {dragActive ? 'Drop your data here' : 'Store your research data here'}
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Excel or CSV files accepted</p>
                        <div className="px-6 py-2 bg-slate-900 dark:bg-teal-600 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors">
                            Browse Files
                        </div>
                        <div className="mt-8 flex gap-4 opacity-40 grayscale group-hover:grayscale-0 transition-all">
                            <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded dark:text-slate-300">XLSX</span>
                            <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded dark:text-slate-300">CSV</span>
                        </div>
                    </label>
                </div>
            ) : (
                <div className="w-full max-w-3xl animate-fade-in">
                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-teal-50 dark:bg-teal-900/20 rounded-lg text-teal-600 dark:text-teal-400">
                                <FileSpreadsheet className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 dark:text-white">{file.name}</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold">Configure Analysis Scope</p>
                            </div>
                        </div>
                        <button
                            onClick={() => { setFile(null); setColumns([]); onReset(); }}
                            className="text-slate-400 hover:text-rose-500 transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Select Question Items / Scales</h4>
                            <span className="text-xs text-slate-500 dark:text-slate-500">{selectedColumns.length} of {columns.length} columns selected</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[300px] overflow-y-auto p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                            {columns.map(col => (
                                <button
                                    key={col}
                                    onClick={() => toggleColumn(col)}
                                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all border ${selectedColumns.includes(col)
                                        ? 'bg-white dark:bg-teal-600 border-teal-500 text-teal-700 dark:text-white shadow-sm'
                                        : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-400 hover:border-slate-300'
                                        }`}
                                >
                                    <span className="truncate mr-2">{col}</span>
                                    {selectedColumns.includes(col) && <Check className="w-3 h-3 flex-shrink-0" />}
                                </button>
                            ))}
                        </div>
                        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-500 italic">
                            * Please exclude ID, Date, and categorical variables. EFA requires numeric scale data (e.g., Likert).
                        </p>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={() => { setFile(null); setColumns([]); }}
                            className="px-6 py-2.5 text-slate-600 dark:text-slate-400 font-bold text-sm uppercase tracking-wider"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="px-10 py-2.5 bg-teal-600 text-white rounded-xl font-bold text-sm uppercase tracking-wider hover:bg-teal-700 shadow-lg shadow-teal-600/20 transition-all hover:-translate-y-0.5"
                        >
                            Confirm & Continue
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Upload;
