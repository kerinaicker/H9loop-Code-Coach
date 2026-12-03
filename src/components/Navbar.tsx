import React from 'react';
import { 
  Bot, 
  CheckCircle2, 
  BookOpen, 
  Terminal, 
  HelpCircle, 
  FileCode, 
  Sparkles, 
  Download, 
  Upload, 
  RotateCcw,
  ShieldAlert,
  GraduationCap,
  Layers,
  FlaskConical,
  AlertTriangle
} from 'lucide-react';
import { CodingTool, OperatingSystem, LearnerProgress } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  progress: LearnerProgress;
  onOpenOnboarding: () => void;
  onExport: () => void;
  onImport: () => void;
  onReset: () => void;
  onToolChange: (tool: CodingTool) => void;
  onOSChange: (os: OperatingSystem) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  progress,
  onOpenOnboarding,
  onExport,
  onImport,
  onReset,
  onToolChange,
  onOSChange
}) => {
  const verifiedCount = Object.values(progress.checklistStatus).filter(s => s === 'verified').length;
  const questionsCorrect = Object.values(progress.questionAnswers).filter(a => a.isCorrect).length;

  const toolLabels: Record<CodingTool, string> = {
    claude: 'Claude Code',
    codex: 'Codex CLI',
    antigravity: 'Antigravity IDE',
    aistudio: 'AI Studio Build'
  };

  const osLabels: Record<OperatingSystem, string> = {
    macos: 'macOS',
    linux: 'Linux',
    windows: 'Windows'
  };

  const navItems = [
    { id: 'overview', label: 'Lab Guide', icon: BookOpen },
    { id: 'coach', label: 'AI Coach', icon: Bot, highlight: true },
    { id: 'roadmap', label: 'C0–C10 Roadmap', icon: Layers, badge: `${verifiedCount}/11` },
    { id: 'validator', label: 'Validator & Evidence', icon: Terminal, badge: progress.finalPassed ? '6 PASS' : undefined },
    { id: 'knowledge', label: 'Q1–Q14 Quiz', icon: GraduationCap, badge: `${questionsCorrect}/14` },
    { id: 'code', label: 'File Viewer', icon: FileCode },
    { id: 'testing', label: '14 Test Scenarios', icon: FlaskConical },
    { id: 'troubleshooting', label: 'Troubleshooting', icon: HelpCircle },
    { id: 'report', label: 'Completion Report', icon: CheckCircle2 }
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-lg text-slate-100">
      {/* Top Banner with Brand and Global Config */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-slate-950 font-black shadow-md shadow-teal-500/20">
            H9
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-teal-200 bg-clip-text text-transparent">
                H9loop Code Coach
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/30 font-medium">
                Project 14
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Code Generation with Claude Code, Codex, Antigravity & AI Studio
            </p>
          </div>
        </div>

        {/* Tool & OS Controls + Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
          {/* Active Tool selector */}
          <div className="flex items-center bg-slate-950 border border-slate-700/80 rounded-lg p-1">
            <span className="text-slate-400 px-2 font-medium">Tool:</span>
            <select
              value={progress.tool}
              onChange={(e) => onToolChange(e.target.value as CodingTool)}
              className="bg-slate-800 text-teal-300 font-semibold rounded px-2 py-1 outline-none border border-slate-700 cursor-pointer hover:bg-slate-700 transition-colors"
            >
              <option value="claude">Claude Code (Primary)</option>
              <option value="codex">Codex CLI</option>
              <option value="antigravity">Antigravity IDE</option>
              <option value="aistudio">Google AI Studio</option>
            </select>
          </div>

          {/* Active OS selector */}
          <div className="flex items-center bg-slate-950 border border-slate-700/80 rounded-lg p-1">
            <span className="text-slate-400 px-2 font-medium">OS:</span>
            <select
              value={progress.os}
              onChange={(e) => onOSChange(e.target.value as OperatingSystem)}
              className="bg-slate-800 text-cyan-300 font-semibold rounded px-2 py-1 outline-none border border-slate-700 cursor-pointer hover:bg-slate-700 transition-colors"
            >
              <option value="macos">macOS</option>
              <option value="linux">Linux</option>
              <option value="windows">Windows</option>
            </select>
          </div>

          {/* Setup Confirmation Status */}
          {progress.confirmedToolAndOS ? (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold">
              <CheckCircle2 className="w-3 h-3" /> Confirmed
            </span>
          ) : (
            <button
              onClick={onOpenOnboarding}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-semibold transition-colors animate-pulse"
              title="Click to confirm your tool and OS setup"
            >
              <AlertTriangle className="w-3 h-3 text-amber-400" /> Default (Confirm Setup)
            </button>
          )}
          <div className="hidden lg:flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg">
            <div className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
              <span>C0–C10: <strong className="text-white">{verifiedCount}/11</strong></span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="flex items-center gap-1.5 text-slate-300">
              <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Q1–Q14: <strong className="text-white">{questionsCorrect}/14</strong></span>
            </div>
          </div>

          {/* Quick utility icons */}
          <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
            <button
              onClick={onOpenOnboarding}
              title="Tour & Rules"
              className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
            </button>
            <button
              onClick={onExport}
              title="Export Progress (JSON)"
              className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={onImport}
              title="Import Progress (JSON)"
              className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <Upload className="w-4 h-4" />
            </button>
            <button
              onClick={onReset}
              title="Reset Progress"
              className="p-1.5 rounded-md hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="border-t border-slate-800/80 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 overflow-x-auto py-2 no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm shadow-teal-500/10'
                      : item.highlight
                        ? 'text-teal-400 hover:bg-slate-800/80 hover:text-teal-300'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : ''}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-teal-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};
