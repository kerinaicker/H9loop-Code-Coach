import React, { useState } from 'react';
import { 
  GraduationCap, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  HelpCircle, 
  ArrowRight, 
  ArrowLeft,
  RotateCcw,
  BookOpen,
  Award
} from 'lucide-react';
import { LearnerProgress } from '../types';
import { KNOWLEDGE_QUESTIONS } from '../data/knowledgeQuestions';

interface KnowledgeAssessmentProps {
  progress: LearnerProgress;
  onUpdateProgress: (updates: Partial<LearnerProgress>) => void;
  onNavigateToReport: () => void;
}

export const KnowledgeAssessment: React.FC<KnowledgeAssessmentProps> = ({
  progress,
  onUpdateProgress,
  onNavigateToReport
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  const currentQ = KNOWLEDGE_QUESTIONS[currentIndex];
  const currentRecord = progress.questionAnswers[currentQ.id];

  const totalQuestions = KNOWLEDGE_QUESTIONS.length;
  const correctCount = Object.values(progress.questionAnswers).filter(a => a.isCorrect).length;
  const isAllComplete = correctCount === totalQuestions;

  const handleSelectOption = (idx: number) => {
    if (hasSubmitted && currentRecord?.isCorrect) return; // Prevent changing if already correct
    setSelectedOption(idx);
    setHasSubmitted(false);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;

    const isCorrect = selectedOption === currentQ.correctIndex;
    const previousAttempts = currentRecord?.attempts || 0;

    const updatedAnswers = {
      ...progress.questionAnswers,
      [currentQ.id]: {
        selected: selectedOption,
        attempts: previousAttempts + 1,
        isCorrect
      }
    };

    onUpdateProgress({ questionAnswers: updatedAnswers });
    setHasSubmitted(true);

    if (!isCorrect) {
      setShowHint(true);
    }
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setShowHint(false);
      setHasSubmitted(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelectedOption(null);
      setShowHint(false);
      setHasSubmitted(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 text-slate-100 space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-teal-400" />
              Official Knowledge Assessment
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-300 font-mono border border-teal-500/30">
              Q1–Q14
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Questions test technical understanding of instruction scoping, skill sandboxing, MCP configurations, and session management.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Mastery Score</span>
            <span className="text-sm font-bold text-teal-300 font-mono">
              {correctCount} / {totalQuestions} Correct
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-teal-400 font-mono">
            {Math.round((correctCount / totalQuestions) * 100)}%
          </div>
        </div>
      </div>

      {/* Progress Bar & Question Jump Pills */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {KNOWLEDGE_QUESTIONS.map((q, idx) => {
          const rec = progress.questionAnswers[q.id];
          const isCurrent = currentIndex === idx;
          return (
            <button
              key={q.id}
              onClick={() => {
                setCurrentIndex(idx);
                setSelectedOption(null);
                setShowHint(false);
                setHasSubmitted(false);
              }}
              className={`w-8 h-8 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 transition-all ${
                isCurrent
                  ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/30'
                  : rec?.isCorrect
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : rec?.attempts
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {q.number}
            </button>
          );
        })}
      </div>

      {/* Question Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        
        {/* Top meta tags */}
        <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
          <span className="font-mono text-teal-400 font-bold">
            Question {currentQ.number} of {totalQuestions}
          </span>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono border border-slate-700">
              {currentQ.examTaskRef}
            </span>
            <span className="text-slate-400 text-[11px] font-sans">
              {currentQ.context}
            </span>
          </div>
        </div>

        {/* Question Text */}
        <h2 className="text-base sm:text-lg font-bold text-white leading-relaxed">
          {currentQ.question}
        </h2>

        {/* Options List */}
        <div className="space-y-3">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOption === idx || (currentRecord && currentRecord.selected === idx && !selectedOption);
            const isCorrectAnswer = idx === currentQ.correctIndex;
            const showFeedback = hasSubmitted || (currentRecord && currentRecord.attempts > 0);

            let borderClass = 'border-slate-800 hover:border-slate-700 bg-slate-950/60';
            if (showFeedback) {
              if (isCorrectAnswer) {
                borderClass = 'border-emerald-500 bg-emerald-950/20 text-emerald-200';
              } else if (isSelected) {
                borderClass = 'border-rose-500 bg-rose-950/20 text-rose-200';
              }
            } else if (isSelected) {
              borderClass = 'border-teal-500 bg-teal-950/30 text-teal-200';
            }

            return (
              <div
                key={idx}
                onClick={() => handleSelectOption(idx)}
                className={`p-4 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all flex items-start gap-3.5 ${borderClass}`}
              >
                <div className={`w-6 h-6 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                  isSelected ? 'bg-teal-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </div>
                <div className="leading-relaxed flex-1">{opt}</div>
              </div>
            );
          })}
        </div>

        {/* Feedback / Hint / Explanation Section */}
        {(showHint || hasSubmitted || currentRecord?.attempts) && (
          <div className="space-y-3 pt-2">
            {/* Incorrect Feedback & Hint */}
            {hasSubmitted && !currentRecord?.isCorrect && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 space-y-1.5 animate-fadeIn">
                <div className="flex items-center gap-2 font-bold text-amber-200">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Not quite right — Here is a hint:
                </div>
                <p className="leading-relaxed">{currentQ.hint}</p>
                <p className="text-[11px] text-amber-400/80">You can try another option and re-submit!</p>
              </div>
            )}

            {/* Correct Feedback & In-depth Explanation */}
            {currentRecord?.isCorrect && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 space-y-1.5 animate-fadeIn">
                <div className="flex items-center gap-2 font-bold text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Correct! Explanation:
                </div>
                <p className="leading-relaxed">{currentQ.explanation}</p>
              </div>
            )}
          </div>
        )}

        {/* Footer Navigation & Submit */}
        <div className="flex items-center justify-between flex-wrap gap-3 pt-4 border-t border-slate-800">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs text-slate-300 flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous
          </button>

          <div className="flex items-center gap-2">
            {!currentRecord?.isCorrect && (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-500/20 transition-all"
              >
                Submit Answer
              </button>
            )}

            {currentIndex < totalQuestions - 1 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                Next Question
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={onNavigateToReport}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-500/30 transition-all"
              >
                View Final Report
                <Award className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
