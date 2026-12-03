import React, { useState } from 'react';
import { 
  HelpCircle, 
  Terminal, 
  FolderTree, 
  FileText, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Search,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';

interface DiagnosticGuide {
  id: string;
  category: string;
  symptom: string;
  cause: string;
  resolution: string[];
  commandSample?: string;
}

export const Troubleshooting: React.FC = () => {
  const [search, setSearch] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>('diag-1');

  const guides: DiagnosticGuide[] = [
    {
      id: 'diag-1',
      category: 'Python & Virtualenv',
      symptom: 'PowerShell error: "running scripts is disabled on this system" when running .venv\\Scripts\\activate',
      cause: 'Windows PowerShell default execution policy blocks unsigned script execution.',
      resolution: [
        'Open PowerShell in your lab folder.',
        'Run: Set-ExecutionPolicy -Scope Process Bypass',
        'Re-run: .venv\\Scripts\\activate',
        'Verify that the shell prompt begins with (.venv).'
      ],
      commandSample: 'Set-ExecutionPolicy -Scope Process Bypass\n.venv\\Scripts\\activate'
    },
    {
      id: 'diag-2',
      category: 'Folder Paths',
      symptom: 'python main.py returns "No such file or directory" or agent cannot find CLAUDE.md',
      cause: 'Terminal working directory is parent repo instead of the required lab subfolder.',
      resolution: [
        'Run `pwd` (macOS/Linux) or `cd` (Windows) to inspect your current folder.',
        'Navigate into the designated lab folder: `cd 02_code_generation_workflows/`.',
        'Verify directory contents with `ls` or `dir` — you must see `main.py`, `manage.py`, and `CLAUDE.md`.'
      ],
      commandSample: 'cd 02_code_generation_workflows/\nls -la'
    },
    {
      id: 'diag-3',
      category: 'Instructions Hierarchy',
      symptom: 'Validator Check 1 or 2 FAILS: "CLAUDE.md does not import coding_standards.md" or "app/CLAUDE.md not found"',
      cause: 'The @import directive was placed after markdown headings, or coding_standards.md was placed inside app/ instead of root.',
      resolution: [
        'Ensure coding_standards.md is created in the PROJECT ROOT (not inside app/).',
        'Open CLAUDE.md and verify that `@import coding_standards.md` is the very first line of the file before any markdown headers.',
        'Ensure `app/CLAUDE.md` exists with snake_case and PROD-XXX conventions.',
        'Run `python main.py` and select option 2 to check the hierarchy.'
      ],
      commandSample: '@import coding_standards.md\n\n# Project 14 Instructions...'
    },
    {
      id: 'diag-4',
      category: 'Path-Specific Rules',
      symptom: 'Validator Check 3 FAILS: "Path rules not detected or invalid glob pattern"',
      cause: 'Missing YAML frontmatter dashes (---) or missing exclusion pattern for test files in api-conventions.md.',
      resolution: [
        'Check that directory `.claude/rules/` exists.',
        'In `.claude/rules/test-conventions.md`, frontmatter must contain `paths: ["**/*.test.py"]`.',
        'In `.claude/rules/api-conventions.md`, frontmatter must contain both `app/**/*.py` and the exclusion `!**/*.test.py`.',
        'Run `python main.py` option 3 to verify.'
      ],
      commandSample: '---\npaths:\n  - "app/**/*.py"\n  - "!**/*.test.py"\n---'
    },
    {
      id: 'diag-5',
      category: 'Skills & Commands',
      symptom: 'Validator Check 4 FAILS: "review.md missing or missing context: fork"',
      cause: 'The review skill was saved in ~/.claude/commands/ (personal) instead of project root `.claude/commands/`, or frontmatter omitted `context: fork`.',
      resolution: [
        'Verify path is `.claude/commands/review.md` in the lab root.',
        'Ensure YAML frontmatter contains `context: fork` (isolates verbose review output in sub-agent).',
        'Include `allowed-tools: [Read, Glob, Grep]` and `argument-hint: Path to the file to review`.',
        'Run `python main.py` option 4.'
      ],
      commandSample: '---\ncontext: fork\nallowed-tools:\n  - Read\n  - Glob\n  - Grep\n---'
    },
    {
      id: 'diag-6',
      category: 'MCP Configuration',
      symptom: 'Validator Check 5 FAILS: "mcpServers missing or INVENTORY_SECRET not configured"',
      cause: 'Missing .mcp.json, invalid JSON syntax, or hardcoded raw secret instead of `${INVENTORY_SECRET}` expansion.',
      resolution: [
        'Add `INVENTORY_SECRET=lab02_secret` to your `.env` file.',
        'Create `.mcp.json` at root with "fetch" and "inventory" server keys.',
        'Do not hardcode secrets in .mcp.json! Use environment expansion: `"INVENTORY_SECRET": "${INVENTORY_SECRET}"`.',
        'Restart your agent so it discovers the new MCP servers on startup.',
        'Run `python main.py` option 5.'
      ],
      commandSample: '{\n  "mcpServers": {\n    "inventory": {\n      "command": "python",\n      "args": ["mcp_server/inventory_server.py"],\n      "env": {\n        "INVENTORY_SECRET": "${INVENTORY_SECRET}"\n      }\n    }\n  }\n}'
    },
    {
      id: 'diag-7',
      category: 'Validator Output Parsing',
      symptom: 'Pasting validator output in H9loop Code Coach results in "Clarification Needed / Ambiguous"',
      cause: 'The terminal log was truncated or crashed with a traceback before completing all 6 checks.',
      resolution: [
        'Ensure Python virtual environment is activated.',
        'Run `python main.py` and input `1` (all checks).',
        'Wait until the script finishes printing all checks.',
        'Copy the entire text block from start to finish and paste into the Validator tab.'
      ]
    },
    {
      id: 'diag-8',
      category: 'Session Persistence',
      symptom: 'Validator Check 6 FAILS: "scratch.md not found or missing ## Functions header"',
      cause: 'The agent did not persist the function catalog to `scratch.md` before session close.',
      resolution: [
        'Create `scratch.md` in the project root directory.',
        'Add heading `## Functions` and list the functions in `app/sample_app.py`.',
        'In real usage, use `claude --resume` to reload the session context.',
        'Run `python main.py` option 6.'
      ],
      commandSample: '# Scratchpad\n\n## Functions\n- get_product\n- update_stock\n- calculate_order_total'
    }
  ];

  const filteredGuides = guides.filter(g => 
    g.symptom.toLowerCase().includes(search.toLowerCase()) ||
    g.cause.toLowerCase().includes(search.toLowerCase()) ||
    g.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 text-slate-100 space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-teal-400" />
            Lab Troubleshooting & Diagnostics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Targeted fixes for Python environments, instructions scoping, rule collisions, and MCP configurations.
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search symptoms or error codes..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 outline-none focus:border-teal-500"
          />
        </div>
      </div>

      {/* Guides Accordion */}
      <div className="space-y-3">
        {filteredGuides.map((guide) => {
          const isExpanded = expandedId === guide.id;
          return (
            <div
              key={guide.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition-all shadow-sm"
            >
              <div
                onClick={() => setExpandedId(isExpanded ? null : guide.id)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 text-[10px] font-mono font-bold border border-teal-500/30 shrink-0">
                    {guide.category}
                  </span>
                  <h3 className="font-bold text-sm text-white">
                    {guide.symptom}
                  </h3>
                </div>

                {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
              </div>

              {isExpanded && (
                <div className="px-5 pb-5 pt-1 border-t border-slate-800/80 space-y-4 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
                    <strong className="text-amber-400 block font-mono text-[11px]">Root Cause:</strong>
                    <p className="text-slate-300">{guide.cause}</p>
                  </div>

                  <div className="space-y-2">
                    <strong className="text-teal-400 block font-mono text-[11px]">Resolution Steps:</strong>
                    <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                      {guide.resolution.map((step, idx) => (
                        <li key={idx} className="leading-relaxed">{step}</li>
                      ))}
                    </ol>
                  </div>

                  {guide.commandSample && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-slate-400 font-mono text-[11px]">Sample Configuration:</span>
                      <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-teal-300 font-mono text-xs overflow-x-auto">
                        {guide.commandSample}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
