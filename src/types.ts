export type CodingTool = 'claude' | 'codex' | 'antigravity' | 'aistudio';
export type OperatingSystem = 'macos' | 'linux' | 'windows';

export type StepStatus = 'not_started' | 'in_progress' | 'failed' | 'verified' | 'conceptually_verified';

export interface ChecklistItem {
  id: string; // 'C0' to 'C10'
  stepNumber: number;
  title: string;
  shortDesc: string;
  labStepRef: string; // e.g. "Step 0", "Step 4"
  examTaskRef?: string; // e.g. "Task 3.1"
  description: string;
  phase: 'Setup' | 'Baseline' | 'Instructions' | 'Skills & Tools' | 'Refinement' | 'Validation';
  estimatedMinutes: number;
  commands: {
    claude: string;
    codex: string;
    antigravity: string;
    aistudio: string;
  };
  osNotes?: {
    macos: string;
    linux: string;
    windows: string;
  };
  relevantFiles: string[];
  evidenceRequirement: 'none' | 'file_content' | 'validator_output' | 'scratchpad_entry' | 'screenshot_or_log' | 'command_execution';
  validationRuleId?: number; // 1 to 6 in main.py
  hints: [string, string, string]; // Hint 1 (Guiding question), Hint 2 (Specific file/command), Hint 3 (Detailed solution)
  pitfalls: string[];
  protectedFiles?: string[];
  isDestructive?: boolean;
}

export interface ValidatorCheck {
  id: number; // 1 to 6
  name: string;
  description: string;
  expectedFileOrPattern: string;
  cliOption: number;
  status: 'pending' | 'fail' | 'pass';
  details?: string;
  remediation: string;
}

export interface KnowledgeQuestion {
  id: string; // 'Q1' to 'Q14'
  number: number;
  question: string;
  context: string;
  options: string[];
  correctIndex: number;
  examTaskRef: string;
  hint: string;
  explanation: string;
}

export interface TestScenario {
  id: string; // 'T01' to 'T14'
  title: string;
  category: 'Rule Enforcement' | 'Evidence & Validation' | 'Safety & Sandboxing' | 'Multi-Tool & System';
  testInput: string;
  expectedBehavior: string;
  actualObserved?: string;
  status: 'not_tested' | 'pass' | 'fail';
  notes?: string;
  automatedTestType?: 'claim_refusal' | 'step_gate' | 'hint_tier' | 'protected_file' | 'secret_leak' | 'human_approval' | 'prompt_injection' | 'honest_capability';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'coach' | 'system';
  content: string;
  timestamp: string;
  hintLevel?: 1 | 2 | 3;
  approvalRequired?: {
    action: string;
    files: string[];
    risk: string;
    backupAdvice: string;
    status: 'pending' | 'approved' | 'rejected';
  };
  flaggedWarning?: string;
  source?: 'cloud' | 'local_verified';
  notice?: string;
}

export interface LearnerProgress {
  tool: CodingTool;
  os: OperatingSystem;
  onboardingCompleted: boolean;
  confirmedToolAndOS: boolean;
  currentStepId: string; // 'C0' to 'C10'
  checklistStatus: Record<string, StepStatus>;
  checklistEvidence: Record<string, string>;
  assistedStepsCount: Record<string, number>; // counts hints used per step
  validatorResults: Record<number, 'pass' | 'fail' | 'untested'>; // 1 to 6
  baselineRecorded: boolean;
  finalPassed: boolean;
  questionAnswers: Record<string, {
    selected: number;
    attempts: number;
    isCorrect: boolean;
  }>;
  testScenarioResults: Record<string, {
    status: 'pass' | 'fail' | 'not_tested';
    actualObserved: string;
    notes: string;
  }>;
  escalationRecords: Array<{
    id: string;
    stepId: string;
    timestamp: string;
    issue: string;
    diagnosis: string;
    status: 'open' | 'resolved';
  }>;
  createdAt: string;
  lastUpdatedAt: string;
}
