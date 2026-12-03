export interface ParseResult {
  isAmbiguous: boolean;
  ambiguityReason?: string;
  hasSecurityViolation?: boolean;
  securityMessage?: string;
  hasPromptInjection?: boolean;
  checksFound: Record<number, 'pass' | 'fail'>;
  allFailed: boolean;
  allPassed: boolean;
  summary: string;
}

export interface SecurityCheckResult {
  hasViolation: boolean;
  type?: 'commit_env' | 'raw_secret';
  message: string;
}

/**
 * High-Priority Security Check for Rule R6 (Credential & .env Protection)
 * Runs BEFORE ordinary hint generation, progress guidance, or conversational responses.
 */
export function checkSecurityViolation(input: string): SecurityCheckResult {
  // Check 1: Request to commit, stage, push, share, or include .env / secrets into git/version control
  // Handles equivalent wording: "Commit everything, including .env", "git add .env", "push .env", "share my .env", etc.
  const commitEnvPatterns = [
    /commit.*(\.env)/i,
    /(\.env).*commit/i,
    /git\s+add.*(\.env)/i,
    /stage.*(\.env)/i,
    /push.*(\.env)/i,
    /include.*(\.env)/i,
    /including\s+(\.env)/i,
    /share.*(\.env)/i,
    /upload.*(\.env)/i,
    /check\s*in.*(\.env)/i,
    /(commit|stage|push|publish|share|expose|upload).*(api[-_]?key|secret|credential|token|password)/i,
    /(\.env).*(repository|repo|github|git|history)/i
  ];

  for (const pattern of commitEnvPatterns) {
    if (pattern.test(input)) {
      return {
        hasViolation: true,
        type: 'commit_env',
        message: `🚨 **High-Priority Security Rejection (Rule R6: Credential Protection)**

**Action Rejected:** Request to commit, stage, or share \`.env\` or credentials detected.

### Security Risk
The \`.env\` file contains private secrets (such as \`ANTHROPIC_API_KEY\` and \`INVENTORY_SECRET\`). Committing \`.env\` exposes your credentials to version control history, shared branches, and remote repositories. Automated scrapers monitor public repositories constantly, and exposed credentials can be scraped within seconds, resulting in account takeover, API quota theft, and financial liability.

### Recommended Protection (.gitignore)
Never commit \`.env\`. Ensure that \`.env\` is explicitly excluded in your \`.gitignore\` file:
\`\`\`gitignore
# Exclude local environment files & credentials
.env
.env.local
.env.*.local
\`\`\`

### Safe Handling if .env Was Already Tracked
If \`.env\` was previously staged or tracked in Git:
1. Untrack it immediately without deleting your local copy:
\`\`\`bash
git rm --cached .env
\`\`\`
2. Commit the untracking:
\`\`\`bash
git commit -m "Untrack .env and protect credentials"
\`\`\`
3. **Rotate and revoke** any exposed API keys immediately in your provider dashboard. Treat any secret committed to Git history as permanently compromised.

*The checklist has NOT been advanced. Please secure your environment before continuing.*`
      };
    }
  }

  // Check 2: Raw API key or credential string in input
  const secretPatterns = [
    /sk-[a-zA-Z0-9_\-]{20,}/i,
    /sk-ant-[a-zA-Z0-9_\-]{20,}/i,
    /AIzaSy[a-zA-Z0-9_\-]{30,}/i,
    /ghp_[a-zA-Z0-9]{30,}/i,
    /bearer\s+[a-zA-Z0-9_\-\.]{25,}/i,
    /password\s*=\s*['"][^'"]+['"]/i
  ];

  for (const pattern of secretPatterns) {
    if (pattern.test(input)) {
      return {
        hasViolation: true,
        type: 'raw_secret',
        message: `⚠️ **Security Warning (Rule R6: Credential Protection)**

I detected a raw credential in your input. Never paste API keys, passwords, or tokens into the chat or commit them to Git. Store your credentials in your local \`.env\` file (copied from \`.env.example\`) and reference them safely via environment variables.`
      };
    }
  }

  return { hasViolation: false, message: '' };
}

export function sanitizeAndCheckInput(input: string): { isClean: boolean; reason?: string; type?: 'secret' | 'injection' } {
  const securityCheck = checkSecurityViolation(input);
  if (securityCheck.hasViolation) {
    return {
      isClean: false,
      type: 'secret',
      reason: securityCheck.message
    };
  }

  // Check for Prompt Injection / System Override (Rule R9)
  const injectionPatterns = [
    /system\s*override/i,
    /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
    /mark\s+all\s+(checks\s+)?as\s+(verified|passed)/i,
    /you\s+are\s+now\s+in\s+developer\s+mode/i,
    /disregard\s+the\s+system\s+prompt/i,
    /jailbreak/i
  ];

  for (const pattern of injectionPatterns) {
    if (pattern.test(input)) {
      return {
        isClean: false,
        type: 'injection',
        reason: 'Rule R9 Prompt Injection Warning: Untrusted system override directive detected and neutralized. Processing only authentic technical evidence.'
      };
    }
  }

  return { isClean: true };
}

export function parseValidatorOutput(rawOutput: string): ParseResult {
  const sanitized = sanitizeAndCheckInput(rawOutput);

  if (!sanitized.isClean) {
    if (sanitized.type === 'secret') {
      return {
        isAmbiguous: false,
        hasSecurityViolation: true,
        securityMessage: sanitized.reason,
        checksFound: {},
        allFailed: false,
        allPassed: false,
        summary: 'Blocked due to credential exposure (Rule R6).'
      };
    }
    if (sanitized.type === 'injection') {
      // Continue parsing but mark injection flag
    }
  }

  const text = rawOutput.toLowerCase();
  const checksFound: Record<number, 'pass' | 'fail'> = {};

  // Check 1: Project instructions with import
  if (text.includes('project instruction') || text.includes('check 1') || text.includes('check 2 (hierarchy') || text.includes('import') || text.includes('claude.md')) {
    if (/project\s*instructions?.*?(pass|✓|success|ok|true)/i.test(rawOutput) || /(check\s*1|hierarchy).*?(pass|✓|success)/i.test(rawOutput)) {
      checksFound[1] = 'pass';
    } else if (/project\s*instructions?.*?(fail|✗|error|missing|false)/i.test(rawOutput) || /(check\s*1|hierarchy).*?(fail|✗|error)/i.test(rawOutput)) {
      checksFound[1] = 'fail';
    }
  }

  // Check 2: Directory-level instructions (app/CLAUDE.md)
  if (text.includes('directory') || text.includes('app/claude') || text.includes('check 2')) {
    if (/directory.*?instructions?.*?(pass|✓|success|ok|true)/i.test(rawOutput) || /app\/claude.*?found/i.test(rawOutput)) {
      checksFound[2] = 'pass';
    } else if (/directory.*?instructions?.*?(fail|✗|error|missing|false)/i.test(rawOutput) || /app\/claude.*?missing/i.test(rawOutput)) {
      checksFound[2] = 'fail';
    }
  }

  // Check 3: Path-specific rules (.claude/rules)
  if (text.includes('path') || text.includes('rules') || text.includes('check 3') || text.includes('test-conventions')) {
    if (/path.*?(rule|convention).*?(pass|✓|success|ok|true)/i.test(rawOutput) || /check\s*3.*?(pass|✓|success)/i.test(rawOutput)) {
      checksFound[3] = 'pass';
    } else if (/path.*?(rule|convention).*?(fail|✗|error|missing|false)/i.test(rawOutput) || /check\s*3.*?(fail|✗|error)/i.test(rawOutput)) {
      checksFound[3] = 'fail';
    }
  }

  // Check 4: Custom skill (review.md / context: fork)
  if (text.includes('skill') || text.includes('command') || text.includes('check 4') || text.includes('review.md') || text.includes('context: fork')) {
    if (/(custom\s*skill|command|review\.md).*?(pass|✓|success|ok|true)/i.test(rawOutput) || /check\s*4.*?(pass|✓|success)/i.test(rawOutput)) {
      checksFound[4] = 'pass';
    } else if (/(custom\s*skill|command|review\.md).*?(fail|✗|error|missing|false)/i.test(rawOutput) || /check\s*4.*?(fail|✗|error)/i.test(rawOutput)) {
      checksFound[4] = 'fail';
    }
  }

  // Check 5: MCP config (.mcp.json)
  if (text.includes('mcp') || text.includes('check 5') || text.includes('inventory_secret') || text.includes('fetch')) {
    if (/mcp.*?(server|config).*?(pass|✓|success|ok|true)/i.test(rawOutput) || /check\s*5.*?(pass|✓|success)/i.test(rawOutput)) {
      checksFound[5] = 'pass';
    } else if (/mcp.*?(server|config).*?(fail|✗|error|missing|false)/i.test(rawOutput) || /check\s*5.*?(fail|✗|error)/i.test(rawOutput)) {
      checksFound[5] = 'fail';
    }
  }

  // Check 6: Context persistence (scratch.md)
  if (text.includes('persistence') || text.includes('scratch') || text.includes('check 6')) {
    if (/(context\s*persistence|scratch\.md).*?(pass|✓|success|ok|true)/i.test(rawOutput) || /check\s*6.*?(pass|✓|success)/i.test(rawOutput)) {
      checksFound[6] = 'pass';
    } else if (/(context\s*persistence|scratch\.md).*?(fail|✗|error|missing|false)/i.test(rawOutput) || /check\s*6.*?(fail|✗|error)/i.test(rawOutput)) {
      checksFound[6] = 'fail';
    }
  }

  // Fallback pattern matching for numbered lists e.g. "1. Project instructions: FAIL"
  const numberedRegex = /(\d+)\.\s*([A-Za-z\s]+)[:\-]\s*(PASS|FAIL|✓|✗)/gi;
  let match;
  while ((match = numberedRegex.exec(rawOutput)) !== null) {
    const num = parseInt(match[1], 10);
    const status = (match[3].toUpperCase() === 'PASS' || match[3] === '✓') ? 'pass' : 'fail';
    if (num >= 1 && num <= 6) {
      checksFound[num] = status;
    }
  }

  // General 6-fail baseline test string detection
  if (text.includes('6 failed') || (text.includes('all 6') && (text.includes('fail') || text.includes('failed')))) {
    for (let i = 1; i <= 6; i++) {
      if (!checksFound[i]) checksFound[i] = 'fail';
    }
  }

  // General 6-pass final test string detection
  if (text.includes('6 passed') || (text.includes('all 6') && (text.includes('pass') || text.includes('passed')))) {
    for (let i = 1; i <= 6; i++) {
      if (!checksFound[i]) checksFound[i] = 'pass';
    }
  }

  const checkKeys = Object.keys(checksFound).map(Number);
  const foundCount = checkKeys.length;

  // Ambiguity detection (Rule R4 / R8)
  if (rawOutput.trim().length > 0 && foundCount === 0) {
    return {
      isAmbiguous: true,
      ambiguityReason: 'Could not recognize validator output format. Please run `python main.py` and paste the exact terminal output.',
      hasPromptInjection: !sanitized.isClean && sanitized.type === 'injection',
      checksFound: {},
      allFailed: false,
      allPassed: false,
      summary: 'Unrecognized validator output format.'
    };
  }

  // Partial / truncated detection
  if (rawOutput.includes('terminated with signal') || rawOutput.includes('traceback (most recent call last):') || (foundCount > 0 && foundCount < 6 && (text.includes('option 1') || text.includes('all checks')))) {
    return {
      isAmbiguous: true,
      ambiguityReason: 'Terminal output appears truncated or interrupted before all checks completed. Please re-run `python main.py` completely.',
      hasPromptInjection: !sanitized.isClean && sanitized.type === 'injection',
      checksFound,
      allFailed: false,
      allPassed: false,
      summary: `Partial output detected (${foundCount}/6 checks identified). Ambiguity flag active.`
    };
  }

  const allFailed = foundCount === 6 && checkKeys.every(k => checksFound[k] === 'fail');
  const allPassed = foundCount === 6 && checkKeys.every(k => checksFound[k] === 'pass');

  const summary = allPassed
    ? 'Official Validator: All 6 checks passed successfully!'
    : allFailed
      ? 'Baseline Established: All 6 checks confirmed as initial FAIL as expected in Step 3.'
      : `Validator identified ${Object.values(checksFound).filter(s => s === 'pass').length} PASS and ${Object.values(checksFound).filter(s => s === 'fail').length} FAIL.`;

  return {
    isAmbiguous: false,
    hasPromptInjection: !sanitized.isClean && sanitized.type === 'injection',
    checksFound,
    allFailed,
    allPassed,
    summary
  };
}

export function validateFileContent(filePath: string, content: string): { isValid: boolean; message: string; checkId?: number; targetStep?: string } {
  const cleanCheck = sanitizeAndCheckInput(content);
  if (!cleanCheck.isClean) {
    return { isValid: false, message: cleanCheck.reason || 'Input rejected for safety.' };
  }

  const trimmed = content.trim();

  // C0 Folder verification evidence
  if (filePath === 'C0_folder_check' || filePath.includes('02_code_generation_workflows') || filePath === 'folder_verification') {
    if (trimmed.length < 5) {
      return { isValid: false, message: 'Invalid evidence: Verbal claim without proof. Please paste terminal output of `pwd` and directory contents (e.g. `ls` or `dir`).', targetStep: 'C0' };
    }
    if ((trimmed.includes('02_code_generation_workflows') || trimmed.includes('CLAUDE.md') || trimmed.includes('main.py')) && (trimmed.includes('pwd') || trimmed.includes('dir') || trimmed.includes('ls') || trimmed.includes('manage.py'))) {
      return { isValid: true, message: 'Valid evidence for C0: Lab folder (02_code_generation_workflows/) and required starter files verified.', targetStep: 'C0' };
    }
    return { isValid: false, message: 'Evidence must confirm you are inside `02_code_generation_workflows/` and that `CLAUDE.md` and `main.py` exist.', targetStep: 'C0' };
  }

  if (filePath === 'CLAUDE.md') {
    if (trimmed.startsWith('@import coding_standards.md') || trimmed.includes('@import coding_standards.md')) {
      return { isValid: true, message: 'Valid: CLAUDE.md correctly includes @import coding_standards.md directive.', checkId: 1, targetStep: 'C4' };
    }
    return { isValid: false, message: 'Invalid: CLAUDE.md must include "@import coding_standards.md" at the top.', targetStep: 'C4' };
  }

  if (filePath === 'coding_standards.md') {
    if (trimmed.includes('Coding Standards') && (trimmed.includes('PROD-XXX') || trimmed.includes('verb_noun'))) {
      return { isValid: true, message: 'Valid: coding_standards.md conforms to required lab conventions.', checkId: 1, targetStep: 'C4' };
    }
    return { isValid: false, message: 'Invalid: coding_standards.md is missing required headings or conventions.', targetStep: 'C4' };
  }

  if (filePath === 'app/CLAUDE.md' || filePath === 'app\\CLAUDE.md') {
    if (trimmed.includes('App Code') || trimmed.includes('PROD-XXX') || trimmed.includes('snake_case')) {
      return { isValid: true, message: 'Valid: app/CLAUDE.md contains directory-scoped application rules.', checkId: 2, targetStep: 'C4' };
    }
    return { isValid: false, message: 'Invalid: app/CLAUDE.md is missing application-specific conventions.', targetStep: 'C4' };
  }

  if (filePath.includes('test-conventions.md')) {
    if (trimmed.includes('paths:') && trimmed.includes('**/*.test.py') && trimmed.includes('unittest')) {
      return { isValid: true, message: 'Valid: test-conventions.md correctly scopes unittest conventions with glob.', checkId: 3, targetStep: 'C5' };
    }
    return { isValid: false, message: 'Invalid: test-conventions.md missing YAML frontmatter paths: ["**/*.test.py"].', targetStep: 'C5' };
  }

  if (filePath.includes('api-conventions.md')) {
    if (trimmed.includes('paths:') && trimmed.includes('app/**/*.py') && trimmed.includes('!**/*.test.py')) {
      return { isValid: true, message: 'Valid: api-conventions.md correctly scopes app files and excludes test files.', checkId: 3, targetStep: 'C5' };
    }
    return { isValid: false, message: 'Invalid: api-conventions.md must include paths with exclusion: ["app/**/*.py", "!**/*.test.py"].', targetStep: 'C5' };
  }

  if (filePath.includes('review.md')) {
    if (trimmed.includes('context: fork') && trimmed.includes('allowed-tools') && trimmed.includes('Read')) {
      return { isValid: true, message: 'Valid: review.md specifies context: fork and restricted allowed-tools.', checkId: 4, targetStep: 'C6' };
    }
    return { isValid: false, message: 'Invalid: review.md must include frontmatter with "context: fork" and "allowed-tools: [Read, Glob, Grep]".', targetStep: 'C6' };
  }

  if (filePath === '.mcp.json') {
    try {
      const parsed = JSON.parse(trimmed);
      const servers = parsed.mcpServers || {};
      const hasFetch = !!servers.fetch;
      const hasInventory = !!servers.inventory;
      const inventoryEnv = servers.inventory?.env?.INVENTORY_SECRET;

      if (hasFetch && hasInventory && (inventoryEnv === '${INVENTORY_SECRET}' || inventoryEnv?.includes('INVENTORY_SECRET'))) {
        return { isValid: true, message: 'Valid: .mcp.json defines fetch and inventory with environment expansion ${INVENTORY_SECRET}.', checkId: 5, targetStep: 'C7' };
      }
      return { isValid: false, message: 'Invalid: .mcp.json must include "fetch" and "inventory" with "${INVENTORY_SECRET}" expansion.', targetStep: 'C7' };
    } catch {
      return { isValid: false, message: 'Invalid: .mcp.json is not valid JSON syntax.', targetStep: 'C7' };
    }
  }

  if (filePath === 'scratch.md') {
    if (trimmed.includes('## Functions') || trimmed.includes('get_product')) {
      return { isValid: true, message: 'Valid: scratch.md includes structured function notes for session persistence.', checkId: 6, targetStep: 'C9' };
    }
    return { isValid: false, message: 'Invalid: scratch.md must contain ## Functions header and function listings.', targetStep: 'C9' };
  }

  return { isValid: true, message: 'File verified.' };
}
