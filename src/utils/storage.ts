import { LearnerProgress } from '../types';

const STORAGE_KEY = 'h9loop_code_coach_progress_v2';

export const DEFAULT_PROGRESS: LearnerProgress = {
  tool: 'claude',
  os: 'macos',
  onboardingCompleted: false,
  confirmedToolAndOS: false,
  currentStepId: 'C0',
  checklistStatus: {
    C0: 'not_started',
    C1: 'not_started',
    C2: 'not_started',
    C3: 'not_started',
    C4: 'not_started',
    C5: 'not_started',
    C6: 'not_started',
    C7: 'not_started',
    C8: 'not_started',
    C9: 'not_started',
    C10: 'not_started'
  },
  checklistEvidence: {},
  assistedStepsCount: {
    C0: 0, C1: 0, C2: 0, C3: 0, C4: 0, C5: 0, C6: 0, C7: 0, C8: 0, C9: 0, C10: 0
  },
  validatorResults: {
    1: 'untested',
    2: 'untested',
    3: 'untested',
    4: 'untested',
    5: 'untested',
    6: 'untested'
  },
  baselineRecorded: false,
  finalPassed: false,
  questionAnswers: {},
  testScenarioResults: {},
  escalationRecords: [],
  createdAt: new Date().toISOString(),
  lastUpdatedAt: new Date().toISOString()
};

export function loadProgress(): LearnerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      checklistStatus: { ...DEFAULT_PROGRESS.checklistStatus, ...(parsed.checklistStatus || {}) },
      validatorResults: { ...DEFAULT_PROGRESS.validatorResults, ...(parsed.validatorResults || {}) }
    };
  } catch (e) {
    console.error('Failed to load progress from localStorage:', e);
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: LearnerProgress): void {
  try {
    const updated = {
      ...progress,
      lastUpdatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save progress to localStorage:', e);
  }
}

export function exportProgressJSON(progress: LearnerProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function importProgressJSON(jsonString: string): { success: boolean; data?: LearnerProgress; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { success: false, error: 'Invalid JSON format' };
    }
    if (!parsed.checklistStatus) {
      return { success: false, error: 'Missing required checklistStatus in imported file' };
    }
    const validated: LearnerProgress = {
      ...DEFAULT_PROGRESS,
      ...parsed,
      lastUpdatedAt: new Date().toISOString()
    };
    saveProgress(validated);
    return { success: true, data: validated };
  } catch (e: any) {
    return { success: false, error: e?.message || 'Failed to parse JSON file' };
  }
}
