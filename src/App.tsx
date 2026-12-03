import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Overview } from './components/Overview';
import { CoachChat } from './components/CoachChat';
import { Roadmap } from './components/Roadmap';
import { ValidationHub } from './components/ValidationHub';
import { KnowledgeAssessment } from './components/KnowledgeAssessment';
import { CodeViewer } from './components/CodeViewer';
import { TestingDashboard } from './components/TestingDashboard';
import { Troubleshooting } from './components/Troubleshooting';
import { CompletionReport } from './components/CompletionReport';
import { OnboardingModal } from './components/OnboardingModal';
import { 
  loadProgress, 
  saveProgress, 
  DEFAULT_PROGRESS, 
  exportProgressJSON, 
  importProgressJSON 
} from './utils/storage';
import { LearnerProgress, CodingTool, OperatingSystem, StepStatus } from './types';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

export default function App() {
  const [progress, setProgress] = useState<LearnerProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(!progress.onboardingCompleted);
  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [importModalOpen, setImportModalOpen] = useState<boolean>(false);
  const [importJsonText, setImportJsonText] = useState<string>('');
  const [importError, setImportError] = useState<string | null>(null);
  const [codeViewerFile, setCodeViewerFile] = useState<string | undefined>(undefined);
  const [validatorInitialStep, setValidatorInitialStep] = useState<string | undefined>(undefined);

  // Auto-save progress
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const updateProgress = (updates: Partial<LearnerProgress>) => {
    setProgress((prev) => ({
      ...prev,
      ...updates,
      lastUpdatedAt: new Date().toISOString()
    }));
  };

  const handleToolChange = (tool: CodingTool) => {
    updateProgress({ tool });
  };

  const handleOSChange = (os: OperatingSystem) => {
    updateProgress({ os });
  };

  const handleSelectStep = (stepId: string) => {
    updateProgress({ currentStepId: stepId });
  };

  const handleUpdateStepStatus = (stepId: string, status: StepStatus) => {
    updateProgress({
      checklistStatus: {
        ...progress.checklistStatus,
        [stepId]: status
      }
    });
  };

  const handleExport = () => {
    const jsonStr = exportProgressJSON(progress);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `h9loop_progress_${progress.tool}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = () => {
    setImportError(null);
    const result = importProgressJSON(importJsonText);
    if (result.success && result.data) {
      setProgress(result.data);
      setImportModalOpen(false);
      setImportJsonText('');
    } else {
      setImportError(result.error || 'Failed to import progress');
    }
  };

  const handleConfirmReset = () => {
    setProgress({
      ...DEFAULT_PROGRESS,
      tool: progress.tool,
      os: progress.os,
      onboardingCompleted: true
    });
    setResetModalOpen(false);
  };

  const handleNavigateToCode = (file: string) => {
    setCodeViewerFile(file);
    setActiveTab('code');
  };

  const handleNavigateToValidator = (stepId: string) => {
    setValidatorInitialStep(stepId);
    setActiveTab('validator');
  };

  const handleNavigateToCoach = (stepId: string) => {
    updateProgress({ currentStepId: stepId });
    setActiveTab('coach');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-900">
      
      {/* Global Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        progress={progress}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        onExport={handleExport}
        onImport={() => setImportModalOpen(true)}
        onReset={() => setResetModalOpen(true)}
        onToolChange={handleToolChange}
        onOSChange={handleOSChange}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {activeTab === 'overview' && (
          <Overview
            tool={progress.tool}
            os={progress.os}
            onStartLab={() => setActiveTab('roadmap')}
            onOpenCoach={() => setActiveTab('coach')}
          />
        )}

        {activeTab === 'coach' && (
          <CoachChat
            progress={progress}
            onUpdateProgress={updateProgress}
            onNavigateToTab={setActiveTab}
          />
        )}

        {activeTab === 'roadmap' && (
          <Roadmap
            progress={progress}
            onSelectStep={handleSelectStep}
            onUpdateStepStatus={handleUpdateStepStatus}
            onNavigateToValidator={handleNavigateToValidator}
            onNavigateToCode={handleNavigateToCode}
            onNavigateToCoach={handleNavigateToCoach}
          />
        )}

        {activeTab === 'validator' && (
          <ValidationHub
            progress={progress}
            onUpdateProgress={updateProgress}
            initialStepId={validatorInitialStep}
          />
        )}

        {activeTab === 'knowledge' && (
          <KnowledgeAssessment
            progress={progress}
            onUpdateProgress={updateProgress}
            onNavigateToReport={() => setActiveTab('report')}
          />
        )}

        {activeTab === 'code' && (
          <CodeViewer initialFile={codeViewerFile} />
        )}

        {activeTab === 'testing' && (
          <TestingDashboard
            progress={progress}
            onUpdateProgress={updateProgress}
          />
        )}

        {activeTab === 'troubleshooting' && (
          <Troubleshooting />
        )}

        {activeTab === 'report' && (
          <CompletionReport progress={progress} />
        )}
      </main>

      {/* Onboarding Setup Modal */}
      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        progress={progress}
        onUpdate={updateProgress}
      />

      {/* Rule R7 Reset Confirmation Modal (INSPECT → APPROVE → EXECUTE) */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-amber-400 font-bold text-base">
              <ShieldCheck className="w-5 h-5" />
              Rule R7: Human Approval Required (Reset Progress)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Resetting progress will clear all verified checklist items (C0–C10), 6 validator outcomes, knowledge quiz scores (Q1–Q14), and saved evidence in your browser session.
            </p>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 space-y-1">
              <div><strong>Affected Scope:</strong> Local browser storage & progress state</div>
              <div><strong>Backup:</strong> You can export your progress JSON before resetting.</div>
              <div><strong>Equivalent Lab Command:</strong> python manage.py restart</div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors shadow-md shadow-rose-600/20"
              >
                Confirm Reset Progress
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Progress Import Modal */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-white">Import Progress (JSON)</h3>
            <p className="text-xs text-slate-400">
              Paste your previously exported H9loop Code Coach JSON string below:
            </p>
            <textarea
              rows={6}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Paste JSON here..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-slate-200 outline-none focus:border-teal-500"
            />
            {importError && (
              <div className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                {importError}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleImportSubmit}
                disabled={!importJsonText.trim()}
                className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-40 text-slate-950 font-bold text-xs transition-colors"
              >
                Import Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
