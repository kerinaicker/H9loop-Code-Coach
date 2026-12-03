import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Terminal, 
  Sparkles, 
  ShieldAlert, 
  FileCode, 
  ArrowRight,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import { ChecklistItem, LearnerProgress, StepStatus, CodingTool } from '../types';
import { CHECKLIST_ITEMS } from '../data/labData';

interface RoadmapProps {
  progress: LearnerProgress;
  onSelectStep: (stepId: string) => void;
  onUpdateStepStatus: (stepId: string, status: StepStatus) => void;
  onNavigateToValidator: (stepId: string) => void;
  onNavigateToCode: (filePath: string) => void;
  onNavigateToCoach: (stepId: string) => void;
}

export const Roadmap: React.FC<RoadmapProps> = ({
  progress,
  onSelectStep,
  onUpdateStepStatus,
  onNavigateToValidator,
  onNavigateToCode,
  onNavigateToCoach
}) => {
  const [expandedStep, setExpandedStep] = useState<string>(progress.currentStepId);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const getStatusBadge = (status: StepStatus) => {
    switch (status) {
      case 'verified':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
          </span>
        );
      case 'failed':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" /> Failed
          </span>
        );
      case 'in_progress':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> In Progress
          </span>
        );
      case 'conceptually_verified':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Conceptual
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">
            <Circle className="w-3.5 h-3.5" /> Not Started
          </span>
        );
    }
  };

  const tool = progress.tool as CodingTool;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 text-slate-100 space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            Lab Roadmap: Checklist Items C0–C10
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Sequential step-by-step path following official LAB_README.md instructions. Tailored for <strong className="text-teal-400 uppercase">{progress.tool}</strong> on <strong className="text-cyan-400 uppercase">{progress.os}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Current Focus</span>
            <span className="text-sm font-bold text-teal-300 font-mono">
              Step {progress.currentStepId}
            </span>
          </div>
          <button
            onClick={() => onNavigateToCoach(progress.currentStepId)}
            className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md shadow-teal-500/20"
          >
            Ask Coach
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Checklist Accordion */}
      <div className="space-y-3">
        {CHECKLIST_ITEMS.map((item, idx) => {
          const isExpanded = expandedStep === item.id;
          const status = progress.checklistStatus[item.id] || 'not_started';
          const isCurrent = progress.currentStepId === item.id;
          const cmd = item.commands[tool] || item.commands.claude;

          return (
            <div
              key={item.id}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isCurrent
                  ? 'bg-slate-900/90 border-teal-500/60 shadow-lg shadow-teal-500/10'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Header */}
              <div
                onClick={() => setExpandedStep(isExpanded ? '' : item.id)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-8 h-8 rounded-xl font-mono text-xs font-black flex items-center justify-center shrink-0 ${
                    status === 'verified'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : isCurrent
                        ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/30'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}>
                    {item.id}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-sm sm:text-base text-white truncate">
                        {item.title}
                      </h3>
                      {item.examTaskRef && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-teal-300 font-mono border border-slate-700">
                          {item.examTaskRef}
                        </span>
                      )}
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-medium">
                        {item.phase}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {item.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {getStatusBadge(status)}
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {/* Collapsible Details */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-1 border-t border-slate-800/80 space-y-4 text-xs">
                  <p className="text-slate-300 leading-relaxed text-sm">
                    {item.description}
                  </p>

                  {/* Commands Box */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="font-semibold flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-teal-400" />
                        Exact Commands for {tool.toUpperCase()} ({progress.os}):
                      </span>
                      <button
                        onClick={() => handleCopy(cmd, item.id)}
                        className="text-[11px] text-teal-400 hover:text-teal-300 flex items-center gap-1"
                      >
                        {copiedCmd === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedCmd === item.id ? 'Copied' : 'Copy Command'}
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-teal-300 text-xs overflow-x-auto">
                      {cmd}
                    </pre>
                  </div>

                  {/* OS Specific Notes if any */}
                  {item.osNotes && item.osNotes[progress.os] && (
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-cyan-300">
                      <strong>{progress.os.toUpperCase()} Note:</strong> {item.osNotes[progress.os]}
                    </div>
                  )}

                  {/* Relevant Files and Protected warnings */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-400 font-semibold">Target Files:</span>
                    {item.relevantFiles.map((file) => (
                      <button
                        key={file}
                        onClick={() => onNavigateToCode(file)}
                        className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-teal-300 font-mono flex items-center gap-1 border border-slate-700 transition-colors"
                      >
                        <FileCode className="w-3 h-3" />
                        {file}
                      </button>
                    ))}
                    {item.protectedFiles && item.protectedFiles.length > 0 && (
                      <span className="text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 flex items-center gap-1 font-medium text-[11px]">
                        <ShieldAlert className="w-3 h-3" /> Rule R5 Protected: {item.protectedFiles.join(', ')}
                      </span>
                    )}
                  </div>

                  {/* Common Pitfalls */}
                  {item.pitfalls.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-slate-300 space-y-1">
                      <span className="font-bold text-amber-400 block text-xs">⚠️ Common Pitfalls to Avoid:</span>
                      <ul className="list-disc list-inside space-y-0.5 text-slate-400 text-[11px]">
                        {item.pitfalls.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSelectStep(item.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          isCurrent
                            ? 'bg-teal-500 text-slate-950 font-bold'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        {isCurrent ? 'Active Focus Step' : 'Set as Active Step'}
                      </button>
                      <button
                        onClick={() => onNavigateToCoach(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                        Get Hints (R3)
                      </button>
                    </div>

                    <button
                      onClick={() => onNavigateToValidator(item.id)}
                      className="px-4 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-teal-500/20 transition-all"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      Verify Evidence in Validator
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
