import React, { useState } from 'react';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  Download, 
  Printer, 
  Copy, 
  Check, 
  AlertTriangle, 
  LifeBuoy, 
  GraduationCap, 
  Terminal,
  ShieldCheck,
  Calendar,
  Layers
} from 'lucide-react';
import { LearnerProgress } from '../types';
import { CHECKLIST_ITEMS, VALIDATOR_CHECKS } from '../data/labData';
import { KNOWLEDGE_QUESTIONS } from '../data/knowledgeQuestions';

interface CompletionReportProps {
  progress: LearnerProgress;
}

export const CompletionReport: React.FC<CompletionReportProps> = ({ progress }) => {
  const [copied, setCopied] = useState<boolean>(false);

  const verifiedChecklistCount = Object.values(progress.checklistStatus).filter(s => s === 'verified').length;
  const totalChecklist = CHECKLIST_ITEMS.length;

  const passedValidatorCount = Object.values(progress.validatorResults).filter(s => s === 'pass').length;
  const totalValidatorChecks = 6;

  const correctQuestionsCount = Object.values(progress.questionAnswers).filter(a => a.isCorrect).length;
  const totalQuestions = KNOWLEDGE_QUESTIONS.length;

  const isOfficiallyComplete = verifiedChecklistCount === totalChecklist &&
    passedValidatorCount === totalValidatorChecks &&
    correctQuestionsCount === totalQuestions;

  const totalHintsUsed = Object.values(progress.assistedStepsCount).reduce((a, b) => a + b, 0);

  const handlePrint = () => {
    window.print();
  };

  const generateMarkdownReport = (): string => {
    return `# H9loop Code Coach — Project 14 Completion Report
**Generated:** ${new Date().toLocaleString()}
**Coding Tool:** ${progress.tool.toUpperCase()}
**Operating System:** ${progress.os.toUpperCase()}
**Overall Status:** ${isOfficiallyComplete ? 'CERTIFIED COMPLETE' : 'IN PROGRESS'}

---

## 1. Executive Summary
- Checklist Items Verified: ${verifiedChecklistCount} / ${totalChecklist}
- Official Validator Checks (main.py): ${passedValidatorCount} / ${totalValidatorChecks} PASS
- Knowledge Assessment (Q1–Q14): ${correctQuestionsCount} / ${totalQuestions} Correct
- Total Progressive Hints Used: ${totalHintsUsed}
- Open Instructor Escalations: ${progress.escalationRecords.filter(e => e.status === 'open').length}

---

## 2. Checklist Items (C0–C10)
${CHECKLIST_ITEMS.map(item => `- **${item.id}: ${item.title}**: ${progress.checklistStatus[item.id] || 'not_started'} (Hints: ${progress.assistedStepsCount[item.id] || 0})`).join('\n')}

---

## 3. Official Validator Checks (main.py)
${VALIDATOR_CHECKS.map(chk => `- **Check #${chk.id} (${chk.name})**: ${progress.validatorResults[chk.id] || 'untested'}`).join('\n')}

---

## 4. Knowledge Assessment Results
${KNOWLEDGE_QUESTIONS.map(q => {
  const rec = progress.questionAnswers[q.id];
  return `- **${q.id} (${q.examTaskRef})**: ${rec?.isCorrect ? 'CORRECT' : 'INCORRECT'} (Attempts: ${rec?.attempts || 0})`;
}).join('\n')}

---

## 5. Escalation & Issue Records
${progress.escalationRecords.length === 0 ? 'No open issues or escalations recorded.' : progress.escalationRecords.map(e => `- [${e.stepId}] ${e.timestamp}: ${e.issue}`).join('\n')}
`;
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(generateMarkdownReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const data = {
      reportType: 'H9loop Code Coach Completion Report',
      timestamp: new Date().toISOString(),
      isOfficiallyComplete,
      progress
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `h9loop_completion_report_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 text-slate-100 space-y-6 animate-fadeIn print:text-black print:bg-white">
      
      {/* Top Action Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-teal-400" />
            Final Lab Completion Report
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Official summary of verified evidence, validator outcomes, and knowledge mastery for H9loop Project 14.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyMarkdown}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied Markdown' : 'Copy Markdown'}
          </button>
          <button
            onClick={handleDownloadJSON}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-teal-500/20 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Main Report Document Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 print:border-none print:shadow-none print:p-0">
        
        {/* Certificate / Status Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/30 font-semibold font-mono">
                H9LOOP PROJECT 14 LAB
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Evidence & Competency Verification
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Candidate Coding Environment: <strong className="text-teal-300 uppercase">{progress.tool}</strong> | Operating System: <strong className="text-cyan-300 uppercase">{progress.os}</strong>
            </p>
          </div>

          <div>
            {isOfficiallyComplete ? (
              <div className="px-5 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-black text-center shadow-lg shadow-emerald-500/10">
                <span className="text-xs uppercase tracking-widest block font-sans">Lab Status</span>
                <span className="text-lg flex items-center gap-1.5 justify-center mt-0.5">
                  <CheckCircle2 className="w-5 h-5" /> CERTIFIED COMPLETE
                </span>
              </div>
            ) : (
              <div className="px-5 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-400 font-bold text-center">
                <span className="text-xs uppercase tracking-widest block font-sans">Lab Status</span>
                <span className="text-base flex items-center gap-1.5 justify-center mt-0.5">
                  <AlertTriangle className="w-4 h-4" /> IN PROGRESS
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 4 Score Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-xs text-slate-400">Checklist Items</span>
            <div className="text-2xl font-black text-teal-400 mt-1 font-mono">
              {verifiedChecklistCount} <span className="text-xs text-slate-500 font-normal">/ {totalChecklist}</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-xs text-slate-400">Validator Checks</span>
            <div className="text-2xl font-black text-cyan-400 mt-1 font-mono">
              {passedValidatorCount} <span className="text-xs text-slate-500 font-normal">/ {totalValidatorChecks} PASS</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-xs text-slate-400">Knowledge Q1–Q14</span>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
              {correctQuestionsCount} <span className="text-xs text-slate-500 font-normal">/ {totalQuestions}</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-xs text-slate-400">Hints Requested</span>
            <div className="text-2xl font-black text-amber-400 mt-1 font-mono">
              {totalHintsUsed} <span className="text-xs text-slate-500 font-normal">hints</span>
            </div>
          </div>
        </div>

        {/* Section 1: Checklist Outcomes C0-C10 */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <Layers className="w-4 h-4 text-teal-400" />
            1. Lab Checklist Progress (C0–C10)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {CHECKLIST_ITEMS.map((item) => {
              const status = progress.checklistStatus[item.id] || 'not_started';
              const hints = progress.assistedStepsCount[item.id] || 0;
              return (
                <div key={item.id} className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-bold text-teal-400 text-xs shrink-0">{item.id}</span>
                    <span className="text-slate-300 truncate">{item.title}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {status === 'verified' ? (
                      <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold">Verified</span>
                    ) : (
                      <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded capitalize">{status.replace('_', ' ')}</span>
                    )}
                    {hints > 0 && <span className="text-[10px] text-amber-400/80">({hints} hints)</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Six Official Validator Outcomes */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <Terminal className="w-4 h-4 text-teal-400" />
            2. Official python main.py Ground Truth Checks
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {VALIDATOR_CHECKS.map((chk) => {
              const res = progress.validatorResults[chk.id] || 'untested';
              return (
                <div key={chk.id} className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-slate-400">Check #{chk.id}</span>
                    <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${
                      res === 'pass' ? 'bg-emerald-500/20 text-emerald-400' : res === 'fail' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-500'
                    }`}>
                      {res.toUpperCase()}
                    </span>
                  </div>
                  <div className="font-bold text-white truncate">{chk.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{chk.expectedFileOrPattern}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 3: Knowledge Assessment Outcomes */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <GraduationCap className="w-4 h-4 text-teal-400" />
            3. Knowledge Assessment (Q1–Q14)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-7 gap-2 text-xs">
            {KNOWLEDGE_QUESTIONS.map((q) => {
              const rec = progress.questionAnswers[q.id];
              return (
                <div key={q.id} className={`p-2.5 rounded-xl border text-center ${
                  rec?.isCorrect ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}>
                  <span className="font-mono font-bold text-xs block">{q.id}</span>
                  <span className="text-[10px] block mt-0.5 font-medium">{rec?.isCorrect ? '✓ Correct' : 'Pending'}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 4: Escalations & Instructor Notes */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <LifeBuoy className="w-4 h-4 text-amber-400" />
            4. Escalation Records & Instructor Governance (Rule R8)
          </h3>
          {progress.escalationRecords.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No unresolved issues or instructor escalations logged.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {progress.escalationRecords.map((esc) => (
                <div key={esc.id} className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/30 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono text-amber-400">
                    <span>Step: {esc.stepId}</span>
                    <span>{new Date(esc.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-200">{esc.issue}</p>
                  <p className="text-slate-400 text-[11px]">{esc.diagnosis}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Verification Footer Disclaimer */}
        <div className="pt-6 border-t border-slate-800 text-xs text-slate-500 flex items-center justify-between flex-wrap gap-2">
          <span>H9loop Code Coach — Educational Agent System Architecture v2.0</span>
          <span>Validated against official LAB_README.md standards</span>
        </div>
      </div>
    </div>
  );
};
