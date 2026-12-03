import { KnowledgeQuestion } from '../types';

export const KNOWLEDGE_QUESTIONS: KnowledgeQuestion[] = [
  {
    id: 'Q1',
    number: 1,
    question: 'How is the instructions hierarchy resolved when an agent processes files in a subfolder, and what happens if conventions are set at the user-level instead of project-level?',
    context: 'Step 4 / Task 3.1: Instructions hierarchy (User-level, Project-level, Directory-level)',
    options: [
      'User-level instructions always override project and directory-level instructions, and are automatically shared via Git.',
      'Directory-level instructions (e.g. app/CLAUDE.md) scope conventions to that specific directory; user-level instructions (~/.claude/CLAUDE.md) are personal and will NOT be shared with teammates via version control.',
      'All instruction files must be placed in a single monolithic root CLAUDE.md; nested files are ignored by agentic tools.',
      'User-level settings are committed to .git/config and synchronized across all developers who clone the repo.'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 3.1',
    hint: 'Think about version control: does ~/.claude/ or ~/.codex/ get committed to GitHub?',
    explanation: 'Directory-level instructions apply only when editing files within that subfolder. User-level instructions (~/.claude/CLAUDE.md) are strictly personal and never committed to Git. If a teammate is missing instructions, they were likely mistakenly configured at the user-level.'
  },
  {
    id: 'Q2',
    number: 2,
    question: 'In Claude Code, what is the exact syntax and placement requirement for referencing an external coding standards markdown file from CLAUDE.md?',
    context: 'Step 4 / Task 3.1: Modular imports in CLAUDE.md',
    options: [
      '#include "coding_standards.md" inside the code block at the bottom of CLAUDE.md',
      '@import coding_standards.md placed at the very top of CLAUDE.md before the first heading',
      'import "./coding_standards.md" in package.json',
      '{ "import": "coding_standards.md" } inside .claude.json'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 3.1',
    hint: 'Review Step 4.3 in LAB_README.md: what symbol prefixes the import directive?',
    explanation: 'Claude Code uses "@import <filename>" placed at the very top of CLAUDE.md before any headings to keep project instructions modular and prevent monolithic configuration files.'
  },
  {
    id: 'Q3',
    number: 3,
    question: 'Where should path-specific rules be stored in Claude Code, and how does the agent identify which files they apply to?',
    context: 'Step 5 / Task 3.3: Path-scoped rules with YAML frontmatter',
    options: [
      'In .claude/rules/*.md using YAML frontmatter with a "paths:" list of glob patterns',
      'In a rules.txt file located in the root directory listing file extensions',
      'Directly in .env using REGEX_PATTERNS environment variable',
      'In the package.json scripts section under "agent-rules"'
    ],
    correctIndex: 0,
    examTaskRef: 'Task 3.3',
    hint: 'Check the folder created in Step 5 and the frontmatter syntax enclosed in triple dashes (---).',
    explanation: 'Path-scoped rules are placed in .claude/rules/<name>.md with YAML frontmatter containing `paths:` and glob patterns. They load only when matching files are edited, minimizing token usage.'
  },
  {
    id: 'Q4',
    number: 4,
    question: 'In .claude/rules/api-conventions.md, how do you specify that rules should apply to all Python files in the "app/" directory EXCEPT test files (*.test.py)?',
    context: 'Step 5 / Task 3.3: Glob exclusions in path rules',
    options: [
      'paths: ["app/**/*.py --exclude-tests"]',
      'paths: ["app/**/*.py", "!**/*.test.py"]',
      'ignore: ["*.test.py"] inside package.json',
      'filter: "not test" in CLAUDE.md'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 3.3',
    hint: 'Standard glob patterns use an exclamation mark (!) prefix for exclusion.',
    explanation: 'The exclamation mark prefix `!**/*.test.py` tells the glob matcher to exclude test files from matching the `app/**/*.py` rule, preventing rules from conflicting.'
  },
  {
    id: 'Q5',
    number: 5,
    question: 'What is the key difference between creating a custom command in .claude/commands/ versus ~/.claude/commands/?',
    context: 'Step 6 / Task 3.2: Reusable commands/skills scoping',
    options: [
      'Commands in .claude/commands/ are project-scoped and committed to version control for the entire team, while ~/.claude/commands/ are personal and local only.',
      'Commands in .claude/commands/ can only run bash scripts, whereas ~/.claude/commands/ can run Python.',
      'There is no difference; Claude Code merges them identically and pushes both to Git.',
      '~/.claude/commands/ is required for all CI/CD pipelines.'
    ],
    correctIndex: 0,
    examTaskRef: 'Task 3.2',
    hint: 'The tilde (~) represents the user home directory.',
    explanation: '.claude/commands/ is project-scoped and version-controlled, making custom commands shared with all collaborators. ~/.claude/commands/ is user-level and stays on the developer machine.'
  },
  {
    id: 'Q6',
    number: 6,
    question: 'Why should a reusable code review command specify "context: fork" in its YAML frontmatter?',
    context: 'Step 6 / Task 3.2: Skill isolation and context preservation',
    options: [
      'It creates a new Git repository for the review comments.',
      'It runs the review in an isolated sub-agent, preventing verbose analysis and line-by-line findings from polluting the main conversation context window.',
      'It automatically forks the GitHub upstream repository before editing files.',
      'It speeds up execution by skipping syntax validation.'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 3.2',
    hint: 'Think about token limits: code reviews produce long reports that would crowd out subsequent prompts.',
    explanation: '`context: fork` isolates the review execution in a sub-agent. The verbose output remains in the fork, returning only the summary to the primary conversation to preserve context space.'
  },
  {
    id: 'Q7',
    number: 7,
    question: 'Which frontmatter setting in a Claude Code command restricts the agent from modifying files during a review?',
    context: 'Step 6 / Task 3.2: Tool permission sandboxing',
    options: [
      'readonly: true',
      'allowed-tools: [Read, Glob, Grep]',
      'permissions: "no-write"',
      'sandbox-mode: strict'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 3.2',
    hint: 'Look at the allowed tools listed in Step 6.3: Read, Glob, Grep without Edit or Write.',
    explanation: 'The `allowed-tools` parameter explicitly specifies the whitelist of tools permitted. Omitting Edit and Write ensures the review command cannot mutate source files.'
  },
  {
    id: 'Q8',
    number: 8,
    question: 'How do you prompt the user for an argument when calling a custom command like "/review", and how is that argument injected into the prompt?',
    context: 'Step 6 / Task 3.2: Dynamic skill arguments',
    options: [
      'Use argument-hint: "Path to file" in frontmatter and reference $ARGUMENTS in the prompt body.',
      'Use input: true and reference {{input}} in the markdown.',
      'Custom commands cannot accept arguments in Claude Code.',
      'Arguments must be passed via environment variables only.'
    ],
    correctIndex: 0,
    examTaskRef: 'Task 3.2',
    hint: 'Review Step 6.3: notice `argument-hint:` and the placeholder `$ARGUMENTS`.',
    explanation: '`argument-hint:` prompts the user when no parameter is passed, and `$ARGUMENTS` is replaced with the user-provided string (e.g. `app/sample_app.py`).'
  },
  {
    id: 'Q9',
    number: 9,
    question: 'Where should team-shared MCP servers be configured, and where should personal experimental MCP servers be configured?',
    context: 'Step 7 / Task 2.4: MCP configuration scoping',
    options: [
      'Team-shared in project-level .mcp.json (committed to git); personal tools in user-level ~/.claude.json.',
      'Team-shared in package.json; personal tools in .bashrc.',
      'All MCP servers must be configured globally in /etc/mcp/config.json.',
      'Project-level MCP servers are not supported in Claude Code.'
    ],
    correctIndex: 0,
    examTaskRef: 'Task 2.4',
    hint: 'Project-level configs are checked into git; user-level configs reside in your home folder (~).',
    explanation: '.mcp.json at the project root is committed to source control so all developers have access to the required MCP servers. Personal servers belong in ~/.claude.json.'
  },
  {
    id: 'Q10',
    number: 10,
    question: 'How should sensitive credentials (such as INVENTORY_SECRET) be referenced in .mcp.json without hardcoding secrets in version control?',
    context: 'Step 7 / Task 2.4: Secure credential handling in MCP config',
    options: [
      'Write the plaintext secret directly into .mcp.json since git ignores JSON files.',
      'Use environment variable expansion syntax: "INVENTORY_SECRET": "${INVENTORY_SECRET}" inside the env object.',
      'Encrypt the file using GPG and commit .mcp.json.gpg.',
      'Pass the password as a command-line argument in the "args" array.'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 2.4',
    hint: 'Notice the syntax "${VAR_NAME}" in Step 7.3.',
    explanation: 'Claude Code expands `${VARIABLE_NAME}` from the execution environment at runtime. This allows keeping `.env` git-ignored while safely committing `.mcp.json`.'
  },
  {
    id: 'Q11',
    number: 11,
    question: 'When should an engineering team prefer a pre-built Community MCP server over building a Custom FastMCP server?',
    context: 'Step 7 / Task 2.4: Community vs Custom MCP servers',
    options: [
      'Never; custom servers should always be written for every integration.',
      'Prefer community servers for standard integrations (e.g. mcp-server-fetch, GitHub, Postgres), reserving custom servers for proprietary team data or internal APIs.',
      'Community servers only work on Linux, so Windows requires custom servers.',
      'Custom servers are only used when the internet connection is offline.'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 2.4',
    hint: 'Think about software maintenance: why reinvent web fetching or GitHub integrations?',
    explanation: 'Community MCP servers provide maintained, tested integrations for industry-standard tools (like fetch or GitHub). Custom FastMCP servers are reserved for bespoke internal business logic.'
  },
  {
    id: 'Q12',
    number: 12,
    question: 'When is it best to use Plan Mode (Shift+Tab or /plan) versus Direct Execution mode?',
    context: 'Step 8 / Task 3.4: Plan mode vs Direct execution selection',
    options: [
      'Always use Plan mode for everything, including 1-line syntax typo fixes.',
      'Use Plan mode for multi-file edits, architectural refactoring, and ambiguous tasks with multiple solutions; use Direct Execution for well-scoped single-file bug fixes.',
      'Direct Execution mode is deprecated in modern AI agents.',
      'Plan mode only works when connected to the internet.'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 3.4',
    hint: 'Consider the cost of unnecessary planning steps on trivial bug fixes versus the risk of unapproved multi-file refactors.',
    explanation: 'Plan mode allows reviewing and refining complex multi-file or architectural changes before code changes occur. Direct execution is faster and optimal for well-scoped single-function fixes.'
  },
  {
    id: 'Q13',
    number: 13,
    question: 'Why are concrete input/output examples more effective than vague qualitative descriptions when asking an agent to add validation?',
    context: 'Step 8 / Task 3.5: Iterative refinement with concrete examples',
    options: [
      'Examples allow the model to generalize expected transformations accurately without ambiguity or triggering clarifying interview questions.',
      'LLMs cannot read English sentences; they only parse Python dictionaries.',
      'Examples reduce the cost of API tokens by 99%.',
      'Vague prompts cause the local terminal to crash.'
    ],
    correctIndex: 0,
    examTaskRef: 'Task 3.5',
    hint: 'Compare: "Improve error handling" vs `get_product("")` -> `{"error": True, "message": "cannot be empty"}`.',
    explanation: 'Vague prompts trigger inconsistent modifications or force the agent into clarifying interview patterns. Targeted input/output examples clearly define the contract and edge cases.'
  },
  {
    id: 'Q14',
    number: 14,
    question: 'What is the primary purpose of maintaining a scratchpad file (scratch.md), and how does "forking a session" differ from resuming it?',
    context: 'Step 9 / Task 1.7 & Task 5.4: Scratchpad persistence and session branching',
    options: [
      'scratch.md is compiled into Python bytecode; forking creates a duplicate git repository.',
      'scratch.md persists key findings outside the conversation window across context compression; forking copies session history into an independent branch to compare approaches without mutating the original session history.',
      'Session forking reverts all disk file changes made in previous turns.',
      'scratch.md is only used by Antigravity; Claude Code ignores external files.'
    ],
    correctIndex: 1,
    examTaskRef: 'Task 1.7, Task 5.4',
    hint: 'Remember: session forking branches conversation history like git branch, but disk changes still persist on disk.',
    explanation: 'A scratchpad file survives context compression and session termination. Forking (`--fork-session`) branches conversation memory to explore alternative strategies without altering the original session thread.'
  }
];
