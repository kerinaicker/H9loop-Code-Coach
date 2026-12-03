import React, { useState } from 'react';
import { 
  Bot, 
  Laptop, 
  Terminal, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  Sparkles,
  Layers,
  FileCheck
} from 'lucide-react';
import { CodingTool, OperatingSystem, LearnerProgress } from '../types';
import { CORE_AGENT_RULES } from '../data/labData';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: LearnerProgress;
  onUpdate: (updates: Partial<LearnerProgress>) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  progress,
  onUpdate
}) => {
  const [step, setStep] = useState<number>(1);
  const [selectedTool, setSelectedTool] = useState<CodingTool>(progress.tool || 'claude');
  const [selectedOS, setSelectedOS] = useState<OperatingSystem>(progress.os || 'macos');

  if (!isOpen) return null;

  const handleFinish = () => {
    onUpdate({
      tool: selectedTool,
      os: selectedOS,
      confirmedToolAndOS: true,
      onboardingCompleted: true
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-teal-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                H9loop Code Coach Setup
                <span className="text-xs px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-semibold border border-teal-500/30">
                  Project 14
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Confirm your learning environment to begin Step C0
              </p>
            </div>
          </div>

          {/* Stepper indicator */}
          <div className="flex items-center gap-2 mt-4">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-teal-400' : 'bg-slate-800'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-teal-400' : 'bg-slate-800'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 3 ? 'bg-teal-400' : 'bg-slate-800'}`} />
          </div>
        </div>

        {/* Body content based on step */}
        <div className="p-6 flex-1 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-teal-400" />
                  Step 1: Confirm Your Coding Tool & Operating System
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Dropdown selections are defaults until you explicitly confirm your setup. Please confirm your tool and operating system before starting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'claude',
                    name: 'Claude Code',
                    tag: 'Primary Lab Focus',
                    desc: 'Uses CLAUDE.md, @import, .claude/rules/, .claude/commands/, and .mcp.json'
                  },
                  {
                    id: 'codex',
                    name: 'Codex CLI',
                    tag: 'Cross-Tool',
                    desc: 'Uses AGENTS.md, .agents/skills/, and .codex/config.toml'
                  },
                  {
                    id: 'antigravity',
                    name: 'Antigravity IDE',
                    tag: 'IDE Workspace',
                    desc: 'Uses AGENTS.md/GEMINI.md, .agent/rules/ with Globs, and Agent Manager'
                  },
                  {
                    id: 'aistudio',
                    name: 'Google AI Studio',
                    tag: 'Build Mode (Web)',
                    desc: 'Browser-based prompt workflow; instruction contents pasted into System instructions'
                  }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedTool(item.id as CodingTool)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      selectedTool === item.id
                        ? 'bg-teal-950/40 border-teal-500 shadow-md shadow-teal-500/10'
                        : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-sm ${selectedTool === item.id ? 'text-teal-300' : 'text-slate-200'}`}>
                        {item.name}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                  </button>
                ))}
              </div>

              {/* Special Note for Google AI Studio */}
              {selectedTool === 'aistudio' && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
                  <div>
                    <strong className="font-semibold block text-amber-200">Google AI Studio Notice:</strong>
                    Google AI Studio Build mode runs in the cloud browser and does not directly execute your local Python validator (<code className="bg-slate-950 px-1 rounded">main.py</code>) or local MCP servers. The practical workflow is to build in AI Studio, export to GitHub/ZIP, then run validation in Claude Code, Codex, or Antigravity!
                  </div>
                </div>
              )}

              {/* OS Selection */}
              <div className="pt-2 border-t border-slate-800">
                <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-2">
                  <Laptop className="w-4 h-4 text-cyan-400" />
                  Confirm Operating System
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'macos', label: 'macOS', hint: 'source .venv/bin/activate' },
                    { id: 'linux', label: 'Linux', hint: 'source .venv/bin/activate' },
                    { id: 'windows', label: 'Windows', hint: '.venv\\Scripts\\activate' }
                  ].map((osItem) => (
                    <button
                      key={osItem.id}
                      onClick={() => setSelectedOS(osItem.id as OperatingSystem)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        selectedOS === osItem.id
                          ? 'bg-cyan-950/40 border-cyan-500 shadow-sm'
                          : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <span className={`block font-bold text-sm ${selectedOS === osItem.id ? 'text-cyan-300' : 'text-slate-300'}`}>
                        {osItem.label}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono block mt-1">
                        {osItem.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-400" />
                  Step 2: Core Agent Rules (R1–R10)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  The coach strictly enforces the refined Version 2 agent governance rules to ensure genuine learning:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[46vh] overflow-y-auto pr-1">
                {CORE_AGENT_RULES.map((rule) => (
                  <div key={rule.id} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                    <div className="flex items-center gap-2 font-bold text-teal-300 mb-1">
                      <span className="px-1.5 py-0.5 rounded bg-teal-500/20 text-[10px] font-mono">
                        {rule.id}
                      </span>
                      {rule.name}
                    </div>
                    <p className="text-slate-300 leading-relaxed text-[11px]">{rule.rule}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-400" />
                  Step 3: Setup Confirmation & Step C0 Isolation
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Ready to start! Here is the strict sequencing we will follow:
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3.5 rounded-xl bg-teal-950/30 border border-teal-500/40 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 font-bold flex items-center justify-center shrink-0">1</span>
                  <div>
                    <strong className="text-white block">Step C0: Folder Verification ONLY:</strong>
                    Confirm you are in <code className="text-teal-300">02_code_generation_workflows/</code> with <code className="text-teal-300">main.py</code> and <code className="text-teal-300">CLAUDE.md</code>.
                    <span className="text-amber-300 block mt-1 font-semibold">Note: The baseline validator is NOT introduced until Step C3. C0 will never be marked complete without evidence.</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">2</span>
                  <div>
                    <strong className="text-slate-200 block">Strict Sequential Progression (Rule R1):</strong>
                    Steps must be completed in order (C0 → C1 → C2 → C3 Baseline → C4... C10). Skipping steps is blocked.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 font-bold flex items-center justify-center shrink-0">3</span>
                  <div>
                    <strong className="text-slate-200 block">High-Priority Secret Protection (Rule R6):</strong>
                    Never commit <code className="text-rose-300">.env</code> or share credentials. Exclude <code className="text-rose-300">.env</code> via <code className="text-rose-300">.gitignore</code>.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer controls */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 flex items-center gap-2 shadow-md shadow-teal-500/20 transition-all"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-teal-400 to-cyan-400 hover:from-teal-300 hover:to-cyan-300 text-slate-950 flex items-center gap-2 shadow-md shadow-teal-500/30 transition-all"
            >
              Confirm Setup & Begin C0
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
