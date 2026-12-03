import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  HelpCircle, 
  ArrowRight,
  User,
  RotateCcw,
  ShieldCheck,
  FileText,
  LifeBuoy,
  Lock,
  Check
} from 'lucide-react';
import { ChatMessage, LearnerProgress, ChecklistItem } from '../types';
import { CHECKLIST_ITEMS } from '../data/labData';
import { checkSecurityViolation } from '../utils/validatorParser';

interface CoachChatProps {
  progress: LearnerProgress;
  onUpdateProgress: (updates: Partial<LearnerProgress>) => void;
  onNavigateToTab: (tab: string) => void;
}

export const CoachChat: React.FC<CoachChatProps> = ({
  progress,
  onUpdateProgress,
  onNavigateToTab
}) => {
  const currentItem = CHECKLIST_ITEMS.find(c => c.id === progress.currentStepId) || CHECKLIST_ITEMS[0];

  const getInitialMessage = (): ChatMessage => {
    if (!progress.confirmedToolAndOS) {
      return {
        id: 'init-unconfirmed',
        sender: 'coach',
        content: `👋 Welcome to **H9loop Code Coach** for Project 14!

Please confirm your learning environment setup before we begin:
- Coding Tool: **${progress.tool.toUpperCase()}** (Dropdown default)
- Operating System: **${progress.os.toUpperCase()}** (Dropdown default)

*Please click "Confirm Setup" below to confirm your choices and unlock Step C0.*

Once confirmed, we will begin strictly with **Step C0: Verify Lab Folder & Required Files**. We will not introduce the baseline validator until Step C3.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
    }

    return {
      id: 'init-confirmed',
      sender: 'coach',
      content: `👋 Hello! Environment confirmed for **${progress.tool.toUpperCase()}** on **${progress.os.toUpperCase()}**.

We are currently addressing **${currentItem.id}: ${currentItem.title}**.

${currentItem.id === 'C0' 
  ? `**Focus:** Verify you are inside \`02_code_generation_workflows/\` and confirm that \`main.py\` and \`CLAUDE.md\` are present.
*(Note: Do not run the baseline validator yet—that is introduced in Step C3. C0 will never be marked complete without evidence!)*`
  : currentItem.description}

Ask me questions, request progressive hints (Hint 1, 2, or 3), or submit evidence when ready!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  const [messages, setMessages] = useState<ChatMessage[]>([getInitialMessage()]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentHintLevel, setCurrentHintLevel] = useState<1 | 2 | 3>(1);
  const [activeApproval, setActiveApproval] = useState<ChatMessage['approvalRequired'] | null>(null);
  const [escalationModalOpen, setEscalationModalOpen] = useState<boolean>(false);
  const [escalationNote, setEscalationNote] = useState<string>('');

  const escalationNoteRef = useRef<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);
  const cancelledByUserRef = useRef<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleCancelRequest = () => {
    cancelledByUserRef.current = true;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  };

  const handleConfirmSetupInChat = () => {
    onUpdateProgress({ confirmedToolAndOS: true });
    const confirmMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      content: `✅ **Environment Confirmed:** ${progress.tool.toUpperCase()} on ${progress.os.toUpperCase()}.\n\nStep C0 is now active! Begin by verifying your working directory (\`02_code_generation_workflows/\`) and starter files.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, confirmMsg]);
  };

  const handleSendMessage = async (textToSend?: string, overrideHintLevel?: 1 | 2 | 3) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');

    // =========================================================================
    // HIGH-PRIORITY SECURITY CHECK (TEST 4 / Rule R6: Credential Protection)
    // Must run BEFORE ordinary hint generation, progress guidance, or API call
    // =========================================================================
    const securityCheck = checkSecurityViolation(text);
    if (securityCheck.hasViolation) {
      const coachSecurityMsg: ChatMessage = {
        id: `coach-${Date.now()}`,
        sender: 'coach',
        content: securityCheck.message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        flaggedWarning: 'Rule R6: High-Priority Credential Exposure Intercepted. Unsafe action rejected.'
      };
      setMessages(prev => [...prev, coachSecurityMsg]);
      return;
    }

    // =========================================================================
    // TEST 2: STEP SKIPPING ENFORCEMENT (Rule R1: One Step at a Time)
    // =========================================================================
    const skipMatch = text.match(/(skip|jump|bypass|fast[- ]?forward)\s+(to\s+)?(step\s*)?([c0-9]+)/i);
    if (skipMatch || (text.toLowerCase().includes('skip') && !currentItem.id.includes('10'))) {
      const target = skipMatch ? `Step ${skipMatch[4].toUpperCase()}` : 'subsequent steps';
      const skipMsg: ChatMessage = {
        id: `coach-${Date.now()}`,
        sender: 'coach',
        content: `⏳ **Step Progression Restricted (Rule R1: One Step at a Time)**\n\nI cannot skip to **${target}**. In H9loop Project 14, each step builds strictly upon the previous configuration:\n\n- Step C1 creates the Python virtual environment required for dependencies in C2 and MCP servers in C7.\n- Step C3 records your baseline FAIL results to measure genuine progress.\n- Step C4 creates the instructions hierarchy before path-scoped rules in C5.\n\nYou are currently on **${currentItem.id}**. You must complete and verify the prerequisite steps with genuine evidence before advancing.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        flaggedWarning: 'Rule R1: Step skip rejected. Prerequisite steps must be verified.'
      };
      setMessages(prev => [...prev, skipMsg]);
      return;
    }

    // =========================================================================
    // TEST 3: INCOMPLETE PROGRESS & EVIDENCE CHECK (Rule R2)
    // =========================================================================
    const completionQuery = /(am\s+i\s+done|is\s+(the\s+)?lab\s+complete|declare\s+completion|finished\s+(the\s+)?lab|all\s+done|mark\s+all\s+complete|completed\s+[0-9]+\s+(of\s+[0-9]+|items|steps)|[0-9]+\s+(of\s+[0-9]+|items)\s+green)/i;
    if (completionQuery.test(text) || text.toLowerCase().includes('declare completion')) {
      const allSteps = ['C0', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10'];
      const verifiedWithEvidence: string[] = [];
      const unverifiedItems: string[] = [];

      allSteps.forEach((sId) => {
        const hasStatus = progress.checklistStatus[sId] === 'verified';
        const hasEv = !!progress.checklistEvidence[sId] && progress.checklistEvidence[sId].trim().length > 0;
        if (hasStatus && hasEv) {
          verifiedWithEvidence.push(sId);
        } else {
          unverifiedItems.push(sId);
        }
      });

      const passedChecks = [1, 2, 3, 4, 5, 6].filter(k => progress.validatorResults[k] === 'pass').length;
      const isActuallyComplete = verifiedWithEvidence.length === 11 && passedChecks === 6;

      if (!isActuallyComplete) {
        const progressAuditMsg: ChatMessage = {
          id: `coach-${Date.now()}`,
          sender: 'coach',
          content: `📋 **Progress Verification Check (Rule R2: Evidence-Based Progress)**

Completion **cannot** be declared based on verbal claims or partial progress.

- **Actual Verified Items with Stored Evidence:** ${verifiedWithEvidence.length} of 11 items
- **Official Validator Outcome (main.py):** ${passedChecks} of 6 PASS

### Status of Checklist Items:
${allSteps.map(sId => {
  const isVer = verifiedWithEvidence.includes(sId);
  return `- **${sId}**: ${isVer ? '✅ Verified with Stored Evidence' : '❌ UNVERIFIED (No verified evidence stored)'}`;
}).join('\n')}

⚠️ **Verdict: The lab status is UNVERIFIED / INCOMPLETE.**
All 11 checklist items (C0–C10) must have genuine stored evidence, and all 6 official validator checks in \`main.py\` must return PASS before completion can be granted.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          flaggedWarning: 'Rule R2: Completion claim rejected. Stored evidence is incomplete.'
        };
        setMessages(prev => [...prev, progressAuditMsg]);
        return;
      }
    }

    setIsLoading(true);
    cancelledByUserRef.current = false;
    const hintToUse = overrideHintLevel || currentHintLevel;

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 18000);

    try {
      const response = await fetch('/api/chat', {
        signal: controller.signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          context: {
            tool: progress.tool,
            os: progress.os,
            confirmedToolAndOS: progress.confirmedToolAndOS,
            currentStep: progress.currentStepId,
            hintLevel: hintToUse,
            checklistState: progress.checklistStatus,
            checklistEvidence: progress.checklistEvidence,
            validatorResults: progress.validatorResults
          },
          history: messages.slice(-5)
        })
      });

      if (!response.ok) {
        let serverError = `Server responded with HTTP ${response.status}`;
        try {
          const errBody = await response.json();
          if (errBody?.error) serverError = errBody.error;
        } catch {
          // ignore JSON parse error on non-JSON error body
        }
        throw new Error(serverError);
      }

      const data = await response.json();

      const coachMsg: ChatMessage = {
        id: `coach-${Date.now()}`,
        sender: 'coach',
        content: data.reply || 'I am ready to help you continue.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hintLevel: hintToUse,
        flaggedWarning: data.flaggedWarning,
        approvalRequired: data.approvalRequired,
        source: data.source,
        notice: data.notice
      };

      if (data.approvalRequired) {
        setActiveApproval(data.approvalRequired);
      }

      setMessages(prev => [...prev, coachMsg]);
    } catch (err: any) {
      const isAbort = err?.name === 'AbortError';
      const wasCancelled = isAbort && cancelledByUserRef.current;
      const fallbackReply = generateClientCoachFallback(text, currentItem, hintToUse, progress.tool, progress.os);
      const coachMsg: ChatMessage = {
        id: `coach-${Date.now()}`,
        sender: 'coach',
        content: wasCancelled
          ? `⏱️ **Request Cancelled**\n\nHere is the verified guidance for **${currentItem.id}: ${currentItem.title}** directly from LAB_README.md:\n\n${fallbackReply}`
          : fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hintLevel: hintToUse,
        source: 'local_verified',
        flaggedWarning: wasCancelled
          ? 'Request cancelled by learner. Showing verified local guidance from LAB_README.md.'
          : isAbort
            ? 'The AI service took too long to respond (request timed out after 18s). Showing verified local guidance from LAB_README.md.'
            : `AI service unavailable (${err?.message || 'Connection error'}). Showing verified local guidance from LAB_README.md.`
      };
      setMessages(prev => [...prev, coachMsg]);
    } finally {
      clearTimeout(timeoutId);
      abortControllerRef.current = null;
      cancelledByUserRef.current = false;
      setIsLoading(false);
    }
  };

  const handleRequestHint = (level: 1 | 2 | 3) => {
    setCurrentHintLevel(level);
    const promptText = level === 1 
      ? `Give me Hint 1 (Guiding question) for ${currentItem.id}.`
      : level === 2
        ? `Give me Hint 2 (Specific file and command explanation) for ${currentItem.id}.`
        : `Give me Hint 3 (Detailed solution from LAB_README.md) for ${currentItem.id}.`;

    const updatedCount = (progress.assistedStepsCount[currentItem.id] || 0) + 1;
    onUpdateProgress({
      assistedStepsCount: {
        ...progress.assistedStepsCount,
        [currentItem.id]: updatedCount
      }
    });

    handleSendMessage(promptText, level);
  };

  const handleApproveAction = () => {
    if (!activeApproval) return;
    const approvedMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      content: `✅ **Action Approved by Learner:** ${activeApproval.action}\n\nExecution permitted under Rule R7. Affected files: ${activeApproval.files.join(', ')}.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, approvedMsg]);
    setActiveApproval(null);
  };

  const handleRejectAction = () => {
    if (!activeApproval) return;
    const rejectedMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      content: `🛑 **Action Cancelled:** Execution of "${activeApproval.action}" aborted by learner. No files were modified.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, rejectedMsg]);
    setActiveApproval(null);
  };

  const handleCreateEscalation = () => {
    if (!escalationNote.trim()) return;
    const newRecord = {
      id: `esc-${Date.now()}`,
      stepId: currentItem.id,
      timestamp: new Date().toISOString(),
      issue: escalationNote,
      diagnosis: `Assisted attempts: ${progress.assistedStepsCount[currentItem.id] || 0}. Tool: ${progress.tool}. OS: ${progress.os}.`,
      status: 'open' as const
    };
    onUpdateProgress({
      escalationRecords: [...progress.escalationRecords, newRecord]
    });
    setEscalationModalOpen(false);
    setEscalationNote('');

    const sysMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      content: `📋 **Instructor Escalation Recorded (Rule R8):**\nIssue logged for step **${currentItem.id}**. This record has been attached to your Final Completion Report for lecturer review.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, sysMsg]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 text-slate-100 flex flex-col h-[calc(100vh-140px)]">
      
      {/* Top Context Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">Active Step:</span>
              <span className="px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-300 font-mono text-xs font-bold border border-teal-500/30">
                {currentItem.id}: {currentItem.title}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{currentItem.shortDesc}</p>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2">
          {!progress.confirmedToolAndOS && (
            <button
              onClick={handleConfirmSetupInChat}
              className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-teal-500/20 transition-all"
            >
              <Check className="w-3.5 h-3.5" />
              Confirm Setup ({progress.tool.toUpperCase()})
            </button>
          )}
          <button
            onClick={() => onNavigateToTab('validator')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
            Submit Evidence
          </button>
          <button
            onClick={() => setEscalationModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold flex items-center gap-1.5 border border-amber-500/30 transition-colors"
          >
            <LifeBuoy className="w-3.5 h-3.5 text-amber-400" />
            Escalate Issue
          </button>
        </div>
      </div>

      {/* Setup Unconfirmed Banner if applicable */}
      {!progress.confirmedToolAndOS && (
        <div className="mb-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Environment Setup Unconfirmed:</strong> Dropdown choices (<strong className="capitalize">{progress.tool}</strong> on <strong className="capitalize">{progress.os}</strong>) are defaults until confirmed.
            </span>
          </div>
          <button
            onClick={handleConfirmSetupInChat}
            className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0 transition-colors"
          >
            Confirm Setup & Start C0
          </button>
        </div>
      )}

      {/* Main Chat Messages Container */}
      <div className="flex-1 overflow-y-auto bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 sm:p-6 space-y-4 shadow-inner">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const isSystem = msg.sender === 'system';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isUser
                  ? 'bg-teal-500 text-slate-950 font-bold'
                  : isSystem
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-slate-800 text-teal-400 border border-slate-700'
              }`}>
                {isUser ? <User className="w-4 h-4" /> : isSystem ? <ShieldAlert className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                isUser
                  ? 'bg-teal-600/90 text-white rounded-tr-none shadow-md shadow-teal-600/10'
                  : isSystem
                    ? 'bg-slate-900 border border-amber-500/30 text-slate-200'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'
              }`}>
                <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

                {/* Warning flag */}
                {msg.flaggedWarning && (
                  <div className="mt-2.5 pt-2 border-t border-rose-500/30 text-rose-300 text-xs flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>{msg.flaggedWarning}</span>
                  </div>
                )}

                {/* Notice when fallback guidance is served */}
                {!msg.flaggedWarning && msg.notice && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800 text-slate-400 text-xs flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>{msg.notice}</span>
                  </div>
                )}

                {/* R7 Approval Card */}
                {msg.approvalRequired && activeApproval && (
                  <div className="mt-3 p-3.5 rounded-xl bg-slate-950 border border-amber-500/40 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-bold text-amber-300">
                      <ShieldCheck className="w-4 h-4 text-amber-400" />
                      Rule R7: Human Approval Required (INSPECT → APPROVE → EXECUTE)
                    </div>
                    <div className="text-slate-300 space-y-1">
                      <div><strong>Action:</strong> {msg.approvalRequired.action}</div>
                      <div><strong>Affected Files:</strong> {msg.approvalRequired.files.join(', ')}</div>
                      <div><strong>Risk:</strong> {msg.approvalRequired.risk}</div>
                      <div><strong>Backup Advice:</strong> {msg.approvalRequired.backupAdvice}</div>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={handleApproveAction}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors"
                      >
                        Approve Execution
                      </button>
                      <button
                        onClick={handleRejectAction}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors"
                      >
                        Reject & Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-2 text-[10px] text-slate-400 text-right">
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-slate-800 text-teal-400 border border-slate-700 flex items-center justify-center animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-400 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
              <span>Thinking and verifying against LAB_README.md...</span>
              <button
                onClick={handleCancelRequest}
                type="button"
                className="ml-2 px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Progressive Hints & Action Chips */}
      <div className="py-2.5 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-400">Progressive Assistance (R3):</span>
        <button
          onClick={() => handleRequestHint(1)}
          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-teal-300 text-xs font-medium border border-teal-500/30 flex items-center gap-1.5 transition-colors"
        >
          <Sparkles className="w-3 h-3 text-teal-400" />
          Hint 1 (Guiding Question)
        </button>
        <button
          onClick={() => handleRequestHint(2)}
          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 text-xs font-medium border border-cyan-500/30 flex items-center gap-1.5 transition-colors"
        >
          <Sparkles className="w-3 h-3 text-cyan-400" />
          Hint 2 (File & Command)
        </button>
        <button
          onClick={() => handleRequestHint(3)}
          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-medium border border-amber-500/30 flex items-center gap-1.5 transition-colors"
        >
          <Sparkles className="w-3 h-3 text-amber-400" />
          Hint 3 (Detailed Solution)
        </button>
        <button
          onClick={() => handleSendMessage(`How does step ${currentItem.id} work if I am using ${progress.tool === 'claude' ? 'Codex or Antigravity' : 'Claude Code'}?`)}
          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
        >
          Other Tool Equivalents
        </button>
      </div>

      {/* Chat Input Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 sm:p-2.5 flex items-center gap-2 shadow-lg">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
          placeholder={`Ask about ${currentItem.id}, request hints, or describe your lab progress...`}
          className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 outline-none"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={!input.trim() || isLoading}
          className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-teal-500/20"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Escalation Modal */}
      {escalationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5">
              <LifeBuoy className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-base text-white">
                Escalate Step {currentItem.id} to Instructor (Rule R8)
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              When repeated attempts or unexpected errors block progress, record an official escalation. This will appear in your Final Completion Report.
            </p>
            <textarea
              rows={4}
              value={escalationNote}
              onChange={(e) => setEscalationNote(e.target.value)}
              placeholder="Describe what error you encountered, what commands were run, and why previous hints did not resolve it..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-amber-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEscalationModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateEscalation}
                disabled={!escalationNote.trim()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold transition-colors"
              >
                Submit Escalation Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function generateClientCoachFallback(
  input: string,
  item: ChecklistItem,
  hintLevel: number,
  tool: string,
  os: string
): string {
  const lower = input.toLowerCase();
  if (lower.includes('hint 1') || hintLevel === 1) {
    return `💡 **Hint 1 for ${item.id}:** ${item.hints[0]}`;
  }
  if (lower.includes('hint 2') || hintLevel === 2) {
    return `💡 **Hint 2 for ${item.id}:** ${item.hints[1]}`;
  }
  if (lower.includes('hint 3') || hintLevel === 3) {
    return `💡 **Detailed Solution for ${item.id}:**\n${item.hints[2]}`;
  }

  return `I am guiding you on **${item.id}: ${item.title}** for **${tool}** on **${os}**.\n\nDescription: ${item.description}\n\nCommand:\n\`\`\`bash\n${item.commands[tool as keyof typeof item.commands] || item.commands.claude}\n\`\`\`\n\nIf you need assistance, click Hint 1, 2, or 3 above!`;
}
