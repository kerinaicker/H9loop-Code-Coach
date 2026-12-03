import React, { useState } from 'react';
import { 
  FileCode, 
  Copy, 
  Check, 
  Layers, 
  FileCheck, 
  ShieldAlert,
  Terminal,
  ExternalLink
} from 'lucide-react';
import { REFERENCE_FILES, ReferenceFile } from '../data/referenceFiles';

interface CodeViewerProps {
  initialFile?: string;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ initialFile }) => {
  const [selectedFile, setSelectedFile] = useState<ReferenceFile>(
    REFERENCE_FILES.find(f => f.path === initialFile) || REFERENCE_FILES[0]
  );
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = selectedFile.content.split('\n');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-slate-100 space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileCode className="w-6 h-6 text-teal-400" />
            Official Lab Reference Files & Templates
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse and inspect official configurations from LAB_README.md for CLAUDE.md, rules, skills, and MCP.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-500/20 transition-all"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied File Contents' : 'Copy File'}
        </button>
      </div>

      {/* Main File Viewer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Sidebar: File List */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 h-fit">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block px-2 mb-2">
            Project Files ({REFERENCE_FILES.length})
          </span>
          <div className="space-y-1">
            {REFERENCE_FILES.map((file) => {
              const isSelected = selectedFile.path === file.path;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-mono transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40 font-bold'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate">{file.path}</span>
                  <span className="text-[10px] text-slate-500 shrink-0 font-sans ml-2">
                    {file.stepRef.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Code Display */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
          
          {/* File Tab Header */}
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="text-teal-400 font-bold">{selectedFile.path}</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] uppercase">
                {selectedFile.language}
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400 text-xs font-sans">
                Lab Reference: {selectedFile.stepRef}
              </span>
            </div>

            <span className="text-xs text-slate-400 font-sans">
              {lines.length} lines
            </span>
          </div>

          {/* Description banner */}
          <div className="px-4 py-2.5 bg-slate-900/60 border-b border-slate-800/80 text-xs text-slate-400">
            <strong>Role:</strong> {selectedFile.description}
          </div>

          {/* Code Block with Line Numbers */}
          <div className="p-4 overflow-x-auto bg-slate-950 font-mono text-xs sm:text-[13px] leading-relaxed max-h-[580px] overflow-y-auto">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/50">
                    <td className="w-10 pr-4 text-right text-slate-600 select-none text-[11px]">
                      {idx + 1}
                    </td>
                    <td className="text-slate-200 whitespace-pre">
                      {line}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
