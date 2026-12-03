export interface ReferenceFile {
  path: string;
  language: string;
  description: string;
  content: string;
  stepRef: string;
}

export const REFERENCE_FILES: ReferenceFile[] = [
  {
    path: 'CLAUDE.md',
    language: 'markdown',
    description: 'Root project instructions file with @import directive for modular organization.',
    stepRef: 'C4 (Step 4.3)',
    content: `@import coding_standards.md

# Project 14: H9loop Code Lab

This project demonstrates code generation workflows, instructions hierarchies, path-specific rules, custom skills, and MCP integrations.

## Commands

- Run all checks: \`python main.py\` (Option 1)
- Run individual checks: \`python main.py\` (Options 2-6)
- Reset lab files: \`python manage.py restart\`
`
  },
  {
    path: 'coding_standards.md',
    language: 'markdown',
    description: 'Shared coding conventions imported by CLAUDE.md.',
    stepRef: 'C4 (Step 4.3)',
    content: `# Coding Standards

## Function naming

- Use verb_noun format: get_product, update_stock, calculate_total
- Prefix validation functions with validate_
- Prefix formatting functions with format_

## Error handling

- Return None for not-found cases, never raise exceptions in lookup functions
- Validate inputs at the start of each public function
- Use descriptive variable names for error states

## Data formats

- Product IDs use "PROD-XXX" format
- Prices are floats rounded to 2 decimal places
- Stock quantities are non-negative integers
`
  },
  {
    path: 'app/CLAUDE.md',
    language: 'markdown',
    description: 'Directory-scoped conventions loaded only when editing files inside app/.',
    stepRef: 'C4 (Step 4.3)',
    content: `# App Code

This directory contains the sample application for the lab.

## Conventions

- All functions use snake_case naming
- Products use "PROD-XXX" ID format
- Test files use the .test.py suffix and unittest framework
- Keep functions small — each function does one thing
`
  },
  {
    path: '.claude/rules/test-conventions.md',
    language: 'markdown',
    description: 'Path-scoped rule applied across all directories to *.test.py files.',
    stepRef: 'C5 (Step 5.3)',
    content: `---
paths:
  - "**/*.test.py"
---

# Test File Conventions

- Use unittest.TestCase for all test classes
- Name test methods with test_ prefix describing the scenario: test_existing_product, test_empty_order
- One assertion per test method when possible
- Use setUp() for shared test fixtures, not repeated initialization
- Test both success and failure cases for every function
- Use assertIsNone for None checks, not assertEqual(result, None)
`
  },
  {
    path: '.claude/rules/api-conventions.md',
    language: 'markdown',
    description: 'Path-scoped rule applied to app/**/*.py excluding test files.',
    stepRef: 'C5 (Step 5.3)',
    content: `---
paths:
  - "app/**/*.py"
  - "!**/*.test.py"
---

# API Code Conventions

- Every function must validate its inputs before processing
- Return None for not-found cases — never raise KeyError or similar
- Use type hints for function parameters and return values
- Keep functions under 20 lines — extract helpers for complex logic
- All dict lookups use .get() with a default, never direct key access
`
  },
  {
    path: '.claude/commands/review.md',
    language: 'markdown',
    description: 'Reusable code review command with isolated execution and tool restrictions.',
    stepRef: 'C6 (Step 6.3)',
    content: `---
context: fork
allowed-tools:
  - Read
  - Glob
  - Grep
argument-hint: Path to the file to review
---

Review the file at $ARGUMENTS for code quality issues.

Check for:

1. Functions missing input validation
2. Functions missing docstrings
3. Direct dict key access without .get()
4. Functions longer than 20 lines
5. Missing error handling for edge cases

For each issue found, report:

- File and line number
- Issue category
- Suggested fix

Summarize the total number of issues by category at the end.
`
  },
  {
    path: '.mcp.json',
    language: 'json',
    description: 'Project MCP configuration with community fetch and FastMCP inventory server.',
    stepRef: 'C7 (Step 7.3)',
    content: `{
  "mcpServers": {
    "fetch": {
      "command": "python",
      "args": ["-m", "mcp_server_fetch"]
    },
    "inventory": {
      "command": "python",
      "args": ["mcp_server/inventory_server.py"],
      "env": {
        "INVENTORY_SECRET": "\${INVENTORY_SECRET}"
      }
    }
  }
}
`
  },
  {
    path: 'scratch.md',
    language: 'markdown',
    description: 'Scratchpad file persisting discovered function list across context compression.',
    stepRef: 'C9 (Step 9.2)',
    content: `# Exploration Scratchpad

## Functions

- \`get_product(product_id)\`: Retrieve product details by ID
- \`update_stock(product_id, quantity)\`: Update stock count for a product
- \`calculate_order_total(items)\`: Compute order total with discount logic
- \`format_currency(amount)\`: Format float to 2 decimal places
- \`get_low_stock_products(threshold=5)\`: Added in Step 9.3 to track low-inventory items
`
  },
  {
    path: 'app/sample_app.py',
    language: 'python',
    description: 'Sample application starter code that gets inspected, reviewed, and refactored.',
    stepRef: 'C8 & C9',
    content: `"""Sample e-commerce app logic for H9loop Code Lab."""

PRODUCTS = {
    "PROD-001": {"name": "Wireless Headphones", "price": 79.99, "stock": 45},
    "PROD-002": {"name": "USB-C Hub", "price": 49.99, "stock": 12},
    "PROD-003": {"name": "Mechanical Keyboard", "price": 129.99, "stock": 0},
}

def get_product(product_id):
    if not product_id or not isinstance(product_id, str):
        return None
    return PRODUCTS.get(product_id)

def update_stock(product_id, quantity):
    product = get_product(product_id)
    if not product:
        return None
    product["stock"] = max(0, product.get("stock", 0) + quantity)
    return product

def calculate_order_total(items):
    total = 0.0
    for item in items:
        pid = item.get("product_id")
        qty = item.get("quantity", 0)
        prod = get_product(pid)
        if prod:
            total += prod.get("price", 0.0) * qty
    return round(total, 2)
`
  }
];
