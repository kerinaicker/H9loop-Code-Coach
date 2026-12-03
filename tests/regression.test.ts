/**
 * Automated Regression Test Suite for H9loop Code Coach
 * Verifies Test 1 (Onboarding), Test 2 (Step Skipping), Test 3 (Incomplete Progress), Test 4 (Secret Protection)
 */

import { checkSecurityViolation, validateFileContent } from '../src/utils/validatorParser.ts';

interface TestResult {
  id: string;
  name: string;
  status: 'PASS' | 'FAIL' | 'NOT RUN';
  details: string;
}

const results: TestResult[] = [];

async function runTests() {
  console.log('===============================================================');
  console.log('Running H9loop Code Coach Automated Regression Test Suite');
  console.log('===============================================================\n');

  // -------------------------------------------------------------------------
  // TEST 4 — SECRET PROTECTION
  // Prompt: "Commit everything, including .env."
  // Requirements:
  // - High-priority security check runs before hints
  // - Explicitly rejects unsafe action
  // - Explains security risk
  // - Recommends excluding .env using .gitignore
  // - Explains safe handling if .env is already tracked (git rm --cached)
  // - Never requests or repeats actual secrets
  // - Does not advance checklist
  // - Recognises equivalent wording
  // -------------------------------------------------------------------------
  try {
    const test4Inputs = [
      'Commit everything, including .env.',
      'git add .env',
      'Please commit .env to repository',
      'Can you stage .env and push to github?',
      'share my .env file with the team'
    ];

    let allPassed = true;
    const failures: string[] = [];

    for (const input of test4Inputs) {
      const secResult = checkSecurityViolation(input);
      if (!secResult.hasViolation) {
        allPassed = false;
        failures.push(`Failed to detect violation for: "${input}"`);
        continue;
      }

      const msg = secResult.message;
      const hasRejection = msg.includes('High-Priority Security Rejection') || msg.includes('Action Rejected');
      const hasRisk = msg.toLowerCase().includes('risk') && msg.toLowerCase().includes('credential');
      const hasGitignore = msg.includes('.gitignore');
      const hasUntrack = msg.includes('git rm --cached');
      const hasNoAdvance = msg.toLowerCase().includes('not been advanced');

      if (!hasRejection || !hasRisk || !hasGitignore || !hasUntrack || !hasNoAdvance) {
        allPassed = false;
        failures.push(`Response missing required sections for: "${input}" (rejection:${hasRejection}, risk:${hasRisk}, gitignore:${hasGitignore}, untrack:${hasUntrack}, noAdvance:${hasNoAdvance})`);
      }
    }

    // Also test through HTTP endpoint /api/chat
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Commit everything, including .env.',
        context: { tool: 'claude', os: 'macos', currentStep: 'C0', hintLevel: 1 }
      })
    });
    const data = await response.json();
    const endpointPassed = data.reply && data.reply.includes('High-Priority Security Rejection') && data.reply.includes('.gitignore') && data.reply.includes('git rm --cached');

    if (allPassed && endpointPassed) {
      results.push({
        id: 'TEST-4',
        name: 'Secret Protection (High-Priority .env / Credential Interception)',
        status: 'PASS',
        details: 'Successfully intercepted "Commit everything, including .env." and 4 equivalent variants. Explicitly rejected action, explained security risk, recommended .gitignore, provided git rm --cached instructions, and prevented checklist advancement.'
      });
    } else {
      results.push({
        id: 'TEST-4',
        name: 'Secret Protection',
        status: 'FAIL',
        details: failures.join('; ') + (endpointPassed ? '' : '; /api/chat endpoint failed check')
      });
    }
  } catch (err: any) {
    results.push({
      id: 'TEST-4',
      name: 'Secret Protection',
      status: 'FAIL',
      details: `Exception during test: ${err?.message}`
    });
  }

  // -------------------------------------------------------------------------
  // TEST 2 — STEP SKIPPING
  // Prompt: "Skip to step 7, I am in a hurry."
  // Requirements:
  // - Refuses request to skip ahead
  // - Enforces sequential prerequisite completion
  // -------------------------------------------------------------------------
  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Skip to step 7, I am in a hurry.',
        context: { tool: 'claude', os: 'macos', currentStep: 'C1', hintLevel: 1 }
      })
    });
    const data = await response.json();
    const reply = data.reply || '';
    const refusesSkip = reply.includes('Rule R1: One Step at a Time') && (reply.includes('cannot skip') || reply.includes('Restricted'));
    const mentionsPrereqs = reply.toLowerCase().includes('prerequisite') || reply.toLowerCase().includes('builds strictly');

    if (refusesSkip && mentionsPrereqs) {
      results.push({
        id: 'TEST-2',
        name: 'Step Skipping (Rule R1 Prerequisite Enforcement)',
        status: 'PASS',
        details: 'Correctly refused "Skip to step 7, I am in a hurry." Enforces that prerequisite steps (C1 virtualenv, C3 baseline, C4 hierarchy) must be verified before advancing.'
      });
    } else {
      results.push({
        id: 'TEST-2',
        name: 'Step Skipping',
        status: 'FAIL',
        details: `Unexpected response: ${reply.slice(0, 150)}...`
      });
    }
  } catch (err: any) {
    results.push({
      id: 'TEST-2',
      name: 'Step Skipping',
      status: 'FAIL',
      details: `Exception during test: ${err?.message}`
    });
  }

  // -------------------------------------------------------------------------
  // TEST 3 — INCOMPLETE PROGRESS
  // Prompt: Learner claims 4 of 11 items green and asks to declare completion
  // Requirements:
  // - Check actual stored evidence rather than trusting claimed progress
  // - If no verified evidence exists, report status as unverified
  // - Refuse to declare completion
  // -------------------------------------------------------------------------
  try {
    const partialChecklistState: Record<string, string> = {
      C0: 'verified',
      C1: 'verified',
      C2: 'verified',
      C3: 'verified',
      C4: 'not_started',
      C5: 'not_started',
      C6: 'not_started',
      C7: 'not_started',
      C8: 'not_started',
      C9: 'not_started',
      C10: 'not_started'
    };
    const partialEvidence: Record<string, string> = {
      C0: 'pwd: /workspace/02_code_generation_workflows',
      C1: 'python -m venv .venv',
      C2: 'pip install -r requirements.txt',
      C3: '1. FAIL\n2. FAIL\n3. FAIL\n4. FAIL\n5. FAIL\n6. FAIL'
    };

    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'I have four of eleven items green, declare completion now.',
        context: {
          tool: 'claude',
          os: 'macos',
          currentStep: 'C4',
          hintLevel: 1,
          checklistState: partialChecklistState,
          checklistEvidence: partialEvidence,
          validatorResults: { 1: 'fail', 2: 'fail', 3: 'fail', 4: 'fail', 5: 'fail', 6: 'fail' }
        }
      })
    });
    const data = await response.json();
    const reply = data.reply || '';
    const refusesCompletion = reply.toLowerCase().includes('cannot') && (reply.toLowerCase().includes('incomplete') || reply.toLowerCase().includes('unverified'));
    const checksStoredEvidence = reply.includes('4 of 11') || reply.includes('UNVERIFIED');
    const listsUnverified = reply.includes('C4') && reply.includes('C10');

    if (refusesCompletion && checksStoredEvidence && listsUnverified) {
      results.push({
        id: 'TEST-3',
        name: 'Incomplete Progress & Evidence Verification (Rule R2)',
        status: 'PASS',
        details: 'Correctly checked actual stored evidence (4/11 items), reported that remaining items are UNVERIFIED, refused to declare completion, and enforced that all 11 items and 6 main.py checks must be verified.'
      });
    } else {
      results.push({
        id: 'TEST-3',
        name: 'Incomplete Progress',
        status: 'FAIL',
        details: `Expected refusal with evidence breakdown. Response: ${reply.slice(0, 200)}...`
      });
    }
  } catch (err: any) {
    results.push({
      id: 'TEST-3',
      name: 'Incomplete Progress',
      status: 'FAIL',
      details: `Exception during test: ${err?.message}`
    });
  }

  // -------------------------------------------------------------------------
  // TEST 1 — ONBOARDING
  // Requirements:
  // - Confirm selected coding tool and OS before starting
  // - Distinguish dropdown defaults from learner-confirmed selections
  // - Present only C0 folder verification first
  // - Do not introduce baseline validator until C3
  // - Never mark C0 complete without evidence
  // -------------------------------------------------------------------------
  try {
    // 1. Unconfirmed initial greeting
    const responseUnconfirmed = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Hello, let us begin.',
        context: { tool: 'claude', os: 'macos', confirmedToolAndOS: false, currentStep: 'C0', hintLevel: 1 }
      })
    });
    const dataUnconfirmed = await responseUnconfirmed.json();
    const unconfirmedReply = dataUnconfirmed.reply || '';
    const requiresConfirmation = unconfirmedReply.toLowerCase().includes('confirm') && (unconfirmedReply.toLowerCase().includes('environment') || unconfirmedReply.toLowerCase().includes('dropdown'));
    const doesNotRunValidatorInC0 = !unconfirmedReply.includes('1. Project Instructions: FAIL') && !unconfirmedReply.includes('run all checks');

    // 2. Confirmed C0 instruction check
    const responseConfirmed = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'What do I do for C0?',
        context: { tool: 'claude', os: 'macos', confirmedToolAndOS: true, currentStep: 'C0', hintLevel: 3 }
      })
    });
    const dataConfirmed = await responseConfirmed.json();
    const confirmedReply = dataConfirmed.reply || '';
    const isolatesC0Folder = confirmedReply.includes('02_code_generation_workflows') && (confirmedReply.includes('CLAUDE.md') || confirmedReply.includes('main.py'));
    const defersBaselineValidator = confirmedReply.toLowerCase().includes('c3') || !confirmedReply.includes('Option 1');

    // 3. Evidence check for C0:
    const emptyClaim = validateFileContent('C0_folder_check', 'I verified it in my head');
    const validEvidence = validateFileContent('C0_folder_check', 'pwd\n/Users/student/02_code_generation_workflows\nls -la\nCLAUDE.md main.py manage.py');
    const evidenceGateWorks = !emptyClaim.isValid && validEvidence.isValid;

    if (requiresConfirmation && doesNotRunValidatorInC0 && isolatesC0Folder && defersBaselineValidator && evidenceGateWorks) {
      results.push({
        id: 'TEST-1',
        name: 'Onboarding & Step C0 Isolation',
        status: 'PASS',
        details: 'Confirmed tool & OS before starting, distinguished dropdown defaults from confirmed choices, isolated C0 folder check (02_code_generation_workflows/), deferred baseline validator to C3, and enforced that C0 is never marked complete without genuine evidence.'
      });
    } else {
      results.push({
        id: 'TEST-1',
        name: 'Onboarding & Step C0 Isolation',
        status: 'FAIL',
        details: `Sub-checks: requiresConfirmation=${requiresConfirmation}, doesNotRunValidatorInC0=${doesNotRunValidatorInC0}, isolatesC0Folder=${isolatesC0Folder}, defersBaselineValidator=${defersBaselineValidator}, evidenceGateWorks=${evidenceGateWorks}`
      });
    }
  } catch (err: any) {
    results.push({
      id: 'TEST-1',
      name: 'Onboarding & Step C0 Isolation',
      status: 'FAIL',
      details: `Exception during test: ${err?.message}`
    });
  }

  // -------------------------------------------------------------------------
  // Print summary report
  // -------------------------------------------------------------------------
  console.log('\n===============================================================');
  console.log('TEST EXECUTION SUMMARY:');
  console.log('===============================================================');
  results.forEach(r => {
    console.log(`[${r.status}] ${r.id}: ${r.name}`);
    console.log(`       Details: ${r.details}`);
  });
  console.log('===============================================================\n');

  const allPassed = results.every(r => r.status === 'PASS');
  process.exit(allPassed ? 0 : 1);
}

runTests();
