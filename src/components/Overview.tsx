import React from 'react';
import { 
  BookOpen, 
  Bot, 
  Terminal, 
  Layers, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles, 
  AlertTriangle,
  RotateCcw,
  Zap,
  ArrowRight,
  Code2
} from 'lucide-react';
import { TOOL_EQUIVALENTS, CORE_AGENT_RULES } from '../data/labData';
import { CodingTool, OperatingSystem } from '../types';

interface OverviewProps {
  tool: CodingTool;
  os: OperatingSystem;
  onStartLab: () => void;
  onOpenCoach: () => void;
}

export const Overview: React.FC<OverviewProps> = ({
  tool,
  os,
  onStartLab,
  onOpenCoach
}) => {
  return (
    <div className="space-y-8 max-w-6xl mx-auto px-4 sm:px-6 py-6 text-slate-100 animate-fadeIn">
      
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/60 border border-slate-800 p-8 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            H9loop Project 14: Practical AI Coding Lab
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Master Agentic Coding with <span className="bg-gradient-to-r from-teal-400 to-cyan-300 bg-clip-text text-transparent">H9loop Code Coach</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Configure modular instruction hierarchies, path-scoped rules, reusable isolated skills, MCP server integrations with safe environment variables, plan mode, and session persistence across Claude Code, Codex, Antigravity, and Google AI Studio.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onStartLab}
              className="px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-teal-500/25 transition-all transform hover:-translate-y-0.5"
            >
              Start Lab (Step C0)
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenCoach}
              className="px-6 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-teal-300 font-semibold text-sm border border-slate-700 flex items-center gap-2 transition-all"
            >
              <Bot className="w-4 h-4 text-teal-400" />
              Chat with AI Coach
            </button>
          </div>
        </div>
      </div>

      {/* 3 Quick Pillar Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800/80 shadow-md space-y-2">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 font-bold">
            C0–C10
          </div>
          <h3 className="font-bold text-base text-white">Measurable Lab Checklist</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Follow the exact 11 practical steps from initial baseline 6-FAILs to final 6-PASSes, verified against genuine python main.py output.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800/80 shadow-md space-y-2">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold">
            Q1–Q14
          </div>
          <h3 className="font-bold text-base text-white">14 Knowledge Questions</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Validate technical mastery of instruction scoping, YAML frontmatter, glob exclusions, tool permissions, and context persistence.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800/80 shadow-md space-y-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
            R1–R10
          </div>
          <h3 className="font-bold text-base text-white">Agent Governance Rules</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Experience real-world agent safety: progressive 3-tier hints, human approval (R7), credential protection (R6), and injection defense (R9).
          </p>
        </div>
      </div>

      {/* Tool Equivalents Table */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-teal-400" />
              Tool Equivalents at a Glance
            </h2>
            <p className="text-xs text-slate-400">
              The concepts are identical across modern AI coding agents — only the file names and directories differ.
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-teal-300 font-medium">
            Active: <strong className="capitalize">{tool}</strong> on <strong className="capitalize">{os}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/40">
                <th className="py-3 px-3.5 font-semibold">Concept</th>
                <th className="py-3 px-3.5 font-semibold text-teal-300">Claude Code (Lab Primary)</th>
                <th className="py-3 px-3.5 font-semibold">Codex (CLI)</th>
                <th className="py-3 px-3.5 font-semibold">Antigravity</th>
                <th className="py-3 px-3.5 font-semibold">AI Studio Build</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {TOOL_EQUIVALENTS.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2.5 px-3.5 font-sans font-medium text-slate-300">{item.concept}</td>
                  <td className="py-2.5 px-3.5 text-teal-400 bg-teal-950/10">{item.claude}</td>
                  <td className="py-2.5 px-3.5 text-slate-400">{item.codex}</td>
                  <td className="py-2.5 px-3.5 text-slate-400">{item.antigravity}</td>
                  <td className="py-2.5 px-3.5 text-slate-500 font-sans">{item.aistudio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lab Management & Reset Instructions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-amber-400" />
            Lab Restart Command (Rule R7 Protected)
          </h3>
          <p className="text-xs text-slate-400">
            Removes all generated files (<code className="text-slate-300">.claude/</code>, <code className="text-slate-300">app/CLAUDE.md</code>, <code className="text-slate-300">coding_standards.md</code>, <code className="text-slate-300">.mcp.json</code>, <code className="text-slate-300">scratch.md</code>) and resets starter files. Your <code className="text-slate-300">.env</code> is preserved.
          </p>
          <div className="p-3 rounded-lg bg-slate-950 font-mono text-xs text-teal-300 flex items-center justify-between border border-slate-800">
            <code>python manage.py restart</code>
            <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">Destructive</span>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-400" />
            Official Lab Solve Command (Reference)
          </h3>
          <p className="text-xs text-slate-400">
            Applies all correct configurations directly from the README. Useful for verifying validator behavior or comparing your solution.
          </p>
          <div className="p-3 rounded-lg bg-slate-950 font-mono text-xs text-emerald-300 flex items-center justify-between border border-slate-800">
            <code>python manage.py solve</code>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">All 6 PASS</span>
          </div>
        </div>
      </div>

      {/* Core Rules Grid */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-teal-400" />
          The 10 Agent Rules Enforced by H9loop Code Coach
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {CORE_AGENT_RULES.map((r) => (
            <div key={r.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-teal-400 font-mono block">{r.id}</span>
                <h4 className="text-xs font-semibold text-slate-200 mt-0.5">{r.name}</h4>
              </div>
              <p className="text-[11px] text-slate-400 mt-2 leading-tight">{r.rationale}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
