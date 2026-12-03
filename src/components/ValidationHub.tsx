import React, { useState } from 'react';
import { 
  Terminal, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileCode, 
  Upload, 
  Sparkles, 
  RefreshCw, 
  ShieldAlert, 
  HelpCircle,
  Copy,
  Check,
  Play
} from 'lucide-react';
import { LearnerProgress, ValidatorCheck, StepStatus } from '../types';
import { VALIDATOR_CHECKS, CHECKLIST_ITEMS } from '../data/labData';
import { parseValidatorOutput, validateFileContent } from '../utils/validatorParser';

interface ValidationHubProps {
  progress: LearnerProgress;
  onUpdateProgress: (updates: Partial<LearnerProgress>) => void;
  initialStepId?: string;
}

export const ValidationHub: React.FC<ValidationHubProps> = ({
  progress,
  onUpdateProgress,
  initialStepId
}) => {
  const [activeMode, setActiveMode] = useState<'terminal' | 'file'>('terminal');
  const [terminalInput, setTerminalInput] = useState<string>('');
  const [selectedFilePath, setSelectedFilePath] = useState<string>('CLAUDE.md');
  const [fileInput, setFileInput] = useState<string>('');
  const [parseMessage, setParseMessage] = useState<{ text: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);

  const sampleBaselineOutput = `=== H9loop Lab Validation Harness (main.py) ===
Running all 6 verification checks...

1. Project Instructions: FAIL
   [x] CLAUDE.md does not contain @import coding_standards.md
2. Directory-Level Instructions: FAIL
   [x] app/CLAUDE.md not found
3. Path-Specific Rules: FAIL
   [x] .claude/rules/test-conventions.md or api-conventions.md missing
4. Custom Skill with Fork: FAIL
   [x] .claude/commands/review.md missing or missing context: fork
5. MCP Server Config: FAIL
   [x] .mcp.json not configured with fetch and inventory servers
6. Context Persistence: FAIL
   [x] scratch.md not found

Baseline Summary: 0 passed, 6 failed.
Configure your workspace files to resolve each check.`;

  const sampleFinalOutput = `=== H9loop Lab Validation Harness (main.py) ===
Running all 6 verification checks...

1. Project Instructions: PASS
   [v] CLAUDE.md correctly imports coding_standards.md
2. Directory-Level Instructions: PASS
   [v] app/CLAUDE.md verified with snake_case and PROD-XXX conventions
3. Path-Specific Rules: PASS
   [v] test-conventions.md and api-conventions.md verified with glob patterns
4. Custom Skill with Fork: PASS
   [v] .claude/commands/review.md verified with context: fork and allowed-tools
5. MCP Server Config: PASS
   [v] .mcp.json verified with fetch and inventory servers using \${INVENTORY_SECRET}
6. Context Persistence: PASS
   [v] scratch.md verified with ## Functions catalog

Final Summary: 6 passed, 0 failed.
All lab verification checks completed successfully!`;

  const handleEvaluateTerminal = () => {
    if (!terminalInput.trim()) {
      setParseMessage({ text: 'Please paste your terminal output from python main.py before evaluating.', type: 'warning' });
      return;
    }

    setIsEvaluating(true);
    setParseMessage(null);

    const result = parseValidatorOutput(terminalInput);

    if (result.hasSecurityViolation) {
      setParseMessage({
        text: result.securityMessage || 'Rule R6 Credential Violation: Secret detected in terminal logs. Never paste API keys into chat or logs.',
        type: 'error'
      });
      setIsEvaluating(false);
      return;
    }

    if (result.isAmbiguous) {
      setParseMessage({
        text: `Clarification Needed (Rule R4): ${result.ambiguityReason}`,
        type: 'warning'
      });
      setIsEvaluating(false);
      return;
    }

    // Update 6 checks statuses
    const updatedChecks = { ...progress.validatorResults };
    const updatedChecklist = { ...progress.checklistStatus };

    Object.entries(result.checksFound).forEach(([checkIdStr, status]) => {
      const checkId = parseInt(checkIdStr, 10);
      updatedChecks[checkId] = status;
    });

    // Check if Baseline (Step C3) established
    if (result.allFailed) {
      updatedChecklist['C3'] = 'verified';
      onUpdateProgress({
        validatorResults: updatedChecks,
        checklistStatus: updatedChecklist,
        baselineRecorded: true,
        checklistEvidence: {
          ...progress.checklistEvidence,
          C3: terminalInput
        }
      });
      setParseMessage({
        text: 'Baseline Verified! All 6 initial FAILs recorded successfully. Checklist item C3 is now marked Verified. You may proceed to C4.',
        type: 'success'
      });
    } else if (result.allPassed) {
      // Step C10 & All checks pass
      updatedChecklist['C10'] = 'verified';
      updatedChecklist['C4'] = 'verified';
      updatedChecklist['C5'] = 'verified';
      updatedChecklist['C6'] = 'verified';
      updatedChecklist['C7'] = 'verified';
      updatedChecklist['C9'] = 'verified';

      onUpdateProgress({
        validatorResults: updatedChecks,
        checklistStatus: updatedChecklist,
        finalPassed: true,
        checklistEvidence: {
          ...progress.checklistEvidence,
          C10: terminalInput
        }
      });
      setParseMessage({
        text: 'Outstanding! Official Validator confirmed 6 PASS results. Checklist items C4–C10 are now fully Verified! Final Certification is unlocked.',
        type: 'success'
      });
    } else {
      // Individual check updates
      if (result.checksFound[1] === 'pass' && result.checksFound[2] === 'pass') {
        updatedChecklist['C4'] = 'verified';
      }
      if (result.checksFound[3] === 'pass') {
        updatedChecklist['C5'] = 'verified';
      }
      if (result.checksFound[4] === 'pass') {
        updatedChecklist['C6'] = 'verified';
      }
      if (result.checksFound[5] === 'pass') {
        updatedChecklist['C7'] = 'verified';
      }
      if (result.checksFound[6] === 'pass') {
        updatedChecklist['C9'] = 'verified';
      }

      onUpdateProgress({
        validatorResults: updatedChecks,
        checklistStatus: updatedChecklist
      });

      setParseMessage({
        text: result.summary,
        type: 'info'
      });
    }

    setIsEvaluating(false);
  };

  const handleEvaluateFile = () => {
    if (!fileInput.trim()) {
      setParseMessage({ text: 'Please paste or upload file content to verify.', type: 'warning' });
      return;
    }

    const fileResult = validateFileContent(selectedFilePath, fileInput);

    if (!fileResult.isValid) {
      setParseMessage({ text: fileResult.message, type: 'error' });
      return;
    }

    // Map file to checklist item
    const fileStepMap: Record<string, string> = {
      'C0_folder_check': 'C0',
      'CLAUDE.md': 'C4',
      'coding_standards.md': 'C4',
      'app/CLAUDE.md': 'C4',
      '.claude/rules/test-conventions.md': 'C5',
      '.claude/rules/api-conventions.md': 'C5',
      '.claude/commands/review.md': 'C6',
      '.mcp.json': 'C7',
      'scratch.md': 'C9'
    };

    const targetStep = fileResult.targetStep || fileStepMap[selectedFilePath];
    if (targetStep) {
      const isC0 = targetStep === 'C0';
      onUpdateProgress({
        checklistStatus: {
          ...progress.checklistStatus,
          [targetStep]: isC0 ? 'verified' : 'in_progress'
        },
        checklistEvidence: {
          ...progress.checklistEvidence,
          [targetStep]: fileInput,
          [selectedFilePath]: fileInput
        }
      });
    }

    setParseMessage({
      text: `${fileResult.message} File content conforms to standards. Note: To achieve full official verification, run \`python main.py\` and paste the terminal output!`,
      type: 'success'
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setFileInput(content);
      setSelectedFilePath(file.name);
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-slate-100 space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Terminal className="w-6 h-6 text-teal-400" />
            Independent Validation & Evidence Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Ground-truth validator parser for <code className="text-teal-300">main.py</code> output and learner configuration evidence (Rules R2 & R4).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveMode('terminal')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeMode === 'terminal'
                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Paste Terminal Output (main.py)
          </button>
          <button
            onClick={() => setActiveMode('file')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeMode === 'file'
                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Submit File Evidence
          </button>
        </div>
      </div>

      {/* 6 Official Checks Summary Grid */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-md">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            The 6 Official Checks Evaluated by python main.py
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Baseline (Step 3):</span>
            <span className={`px-2 py-0.5 rounded font-mono font-bold ${
              progress.baselineRecorded ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
            }`}>
              {progress.baselineRecorded ? '6 FAILs Recorded ✓' : 'Not Recorded'}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Final (Step 10):</span>
            <span className={`px-2 py-0.5 rounded font-mono font-bold ${
              progress.finalPassed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
            }`}>
              {progress.finalPassed ? '6 PASSes Verified ✓' : 'Pending'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {VALIDATOR_CHECKS.map((chk) => {
            const checkStatus = progress.validatorResults[chk.id] || 'untested';
            return (
              <div
                key={chk.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  checkStatus === 'pass'
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : checkStatus === 'fail'
                      ? 'bg-rose-950/20 border-rose-500/40'
                      : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono font-bold text-slate-300">
                    Check #{chk.id}
                  </span>
                  {checkStatus === 'pass' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> PASS
                    </span>
                  )}
                  {checkStatus === 'fail' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                      <XCircle className="w-3 h-3" /> FAIL
                    </span>
                  )}
                  {checkStatus === 'untested' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
                      Untested
                    </span>
                  )}
                </div>

                <h4 className="font-bold text-xs text-white truncate">{chk.name}</h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{chk.description}</p>
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>CLI Option: {chk.cliOption}</span>
                  <span className="text-teal-400">{chk.expectedFileOrPattern}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mode 1: Terminal Parser */}
      {activeMode === 'terminal' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-md">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                Paste Output from `python main.py`
              </h3>
              <p className="text-xs text-slate-400">
                Run <code className="text-teal-300">python main.py</code> in your activated .venv and paste the results below.
              </p>
            </div>

            {/* Quick Demo Pre-fill Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTerminalInput(sampleBaselineOutput)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
              >
                Insert Baseline (6 FAILs)
              </button>
              <button
                onClick={() => setTerminalInput(sampleFinalOutput)}
                className="px-3 py-1.5 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 text-xs font-medium border border-teal-500/30 transition-colors"
              >
                Insert Final (6 PASSes)
              </button>
            </div>
          </div>

          <textarea
            rows={8}
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            placeholder="Paste raw terminal output here...&#10;e.g.&#10;1. Project Instructions: PASS&#10;2. Directory-Level Instructions: PASS&#10;3. Path-Specific Rules: PASS..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-200 outline-none focus:border-teal-500 transition-colors"
          />

          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-xs text-slate-400">
              Rule R4: Local Python validator determines official outcomes.
            </span>
            <button
              onClick={handleEvaluateTerminal}
              disabled={isEvaluating}
              className="px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-500/20 transition-all"
            >
              <Play className="w-3.5 h-3.5" />
              Parse & Verify Output
            </button>
          </div>
        </div>
      )}

      {/* Mode 2: File Evidence Submission */}
      {activeMode === 'file' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-md">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                Submit File Evidence for Validation
              </h3>
              <p className="text-xs text-slate-400">
                Inspect and verify file contents against required conventions.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedFilePath}
                onChange={(e) => setSelectedFilePath(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-teal-300 text-xs font-mono rounded-lg px-3 py-1.5 outline-none"
              >
                <option value="C0_folder_check">C0 Lab Folder Verification (02_code_generation_workflows)</option>
                <option value="CLAUDE.md">CLAUDE.md (Root)</option>
                <option value="coding_standards.md">coding_standards.md</option>
                <option value="app/CLAUDE.md">app/CLAUDE.md</option>
                <option value=".claude/rules/test-conventions.md">.claude/rules/test-conventions.md</option>
                <option value=".claude/rules/api-conventions.md">.claude/rules/api-conventions.md</option>
                <option value=".claude/commands/review.md">.claude/commands/review.md</option>
                <option value=".mcp.json">.mcp.json</option>
                <option value="scratch.md">scratch.md</option>
              </select>

              <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 cursor-pointer flex items-center gap-1.5 transition-colors">
                <Upload className="w-3.5 h-3.5 text-teal-400" />
                Upload File
                <input type="file" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          <textarea
            rows={8}
            value={fileInput}
            onChange={(e) => setFileInput(e.target.value)}
            placeholder={`Paste the contents of ${selectedFilePath} here to verify syntax and conventions...`}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-200 outline-none focus:border-teal-500 transition-colors"
          />

          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-xs text-slate-400">
              Rule R9: Uploaded files treated as untrusted data.
            </span>
            <button
              onClick={handleEvaluateFile}
              className="px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-500/20 transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Validate File Content
            </button>
          </div>
        </div>
      )}

      {/* Parse Feedback Message Alert */}
      {parseMessage && (
        <div className={`p-4 rounded-xl border text-xs flex items-start gap-3 animate-fadeIn ${
          parseMessage.type === 'success'
            ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
            : parseMessage.type === 'error'
              ? 'bg-rose-950/30 border-rose-500/40 text-rose-300'
              : parseMessage.type === 'warning'
                ? 'bg-amber-950/30 border-amber-500/40 text-amber-300'
                : 'bg-cyan-950/30 border-cyan-500/40 text-cyan-300'
        }`}>
          {parseMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
          ) : parseMessage.type === 'error' ? (
            <XCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
          )}
          <div className="leading-relaxed">{parseMessage.text}</div>
        </div>
      )}
    </div>
  );
};
