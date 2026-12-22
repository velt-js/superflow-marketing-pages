// Self-test for scripts/check-mcp-tools.mjs.
//
// Run: npm run test:check-mcp (node --test). CI runs it in the Layer 1 job of
// .github/workflows/site-quality-gate.yml.
//
// Each case builds a small site in a temp folder (the data file, the MCP page
// folders, a /mcp.md builder and two other Markdown builders), copies the
// check script into its scripts/ folder, adds one line, and runs the script
// there as the CLI. The script finds the site from its own path, so this tests
// the real command and its exit code, with no hook into its internals.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), "check-mcp-tools.mjs");

const TOOLS_DATA = `export const MCP_TOOLS = [
  { name: "superflow_list_comments", mode: "read" },
  { name: "superflow_create_comment", mode: "write" },
] as const satisfies readonly McpToolRow[];

export const REMOVED_MCP_TOOLS = [
  "superflow_post_to_slack",
] as const;

export const MCP_TOOL_COUNT: number = MCP_TOOLS.length;
`;

// SLOT is where a case puts its line; a file with no SLOT gets it at the end.
const BASE_FILES = {
  "components/mcp-2026/tools-data.ts": TOOLS_DATA,
  "components/mcp-2026/content.ts": `export const MCP_INTRO = "Use superflow_list_comments to read comments.";
// SLOT
`,
  "app/mcp/page.tsx": `export default function Page() {
  return (
    <main>
      {/* SLOT */}
    </main>
  );
}
`,
  "lib/markdown/pages/static-pages.ts": `function pricingDoc() {
  return {
    // OTHER_SLOT
  };
}

/** /mcp */
function mcpDoc() {
  return {
    count: \`\${MCP_TOOL_COUNT} tools\`,
    // SLOT
  };
}

function toolsDoc() {
  return { body: "Free tools." };
}
`,
  "lib/markdown/pages/monitoring-comparison.ts": `export const COMPARISON = "Monitoring tools compared.";
// SLOT
`,
  "lib/markdown/render.ts": `export const FOOTER = "Read more.";
// SLOT
`,
  "components/home/Hero.tsx": `export const HERO = "Review websites.";
// SLOT
`,
};

/** Build the site, put `edits` in, run the check. */
function runCheck(edits = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "check-mcp-tools-"));
  try {
    for (const [file, text] of Object.entries(BASE_FILES)) {
      mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      writeFileSync(path.join(dir, file), text);
    }
    for (const [key, line] of Object.entries(edits)) {
      const [file, slot = "SLOT"] = key.split("#");
      const full = path.join(dir, file);
      const text = readFileSync(full, "utf8");
      const slotLine = text
        .split("\n")
        .find((entry) => [`// ${slot}`, `{/* ${slot} */}`].includes(entry.trim()));
      assert.ok(slotLine !== undefined || typeof line === "function", `no ${slot} in ${file}`);
      writeFileSync(full, typeof line === "function" ? line(text) : text.replace(slotLine, line));
    }
    mkdirSync(path.join(dir, "scripts"));
    copyFileSync(SCRIPT, path.join(dir, "scripts/check-mcp-tools.mjs"));
    const result = spawnSync(process.execPath, [path.join(dir, "scripts/check-mcp-tools.mjs")], {
      encoding: "utf8",
    });
    return { code: result.status, output: `${result.stdout}${result.stderr}` };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function passes(edits) {
  const { code, output } = runCheck(edits);
  assert.equal(code, 0, `expected the check to pass:\n${output}`);
}

function fails(edits, ...expected) {
  const { code, output } = runCheck(edits);
  assert.equal(code, 1, `expected the check to fail:\n${output}`);
  for (const text of expected) assert.ok(output.includes(text), `expected "${text}" in:\n${output}`);
}

test("the base site passes", () => passes({}));

// Pages that are not about the MCP server are not held to its count rules.
test("a tool count in a non-MCP Markdown page passes", () =>
  passes({ "lib/markdown/pages/monitoring-comparison.ts": `  "We compared 12 tools side by side",` }));

test("a tool count in another builder of static-pages.ts passes", () =>
  passes({ "lib/markdown/pages/static-pages.ts#OTHER_SLOT": `    body: "We compared 12 tools side by side",` }));

// A number before read or write is a count only with "tools" after it.
for (const [file, line] of [
  ["components/mcp-2026/content.ts", `export const STEP = "Step 3 read the report";`],
  ["components/mcp-2026/content.ts", `export const TIP = "Use 2 write-ups per page";`],
  ["lib/markdown/pages/monitoring-comparison.ts", `export const STEP = "Step 3 read the report";`],
  ["lib/markdown/pages/monitoring-comparison.ts", `export const TIP = "Use 2 write-ups per page";`],
  ["app/mcp/page.tsx", `      {/* 2026 read */}`],
  ["app/mcp/page.tsx", `      // 2026 read`],
]) {
  test(`"${line.trim()}" in ${file} passes`, () => passes({ [file]: line }));
}

// A superflow_ name that is not shaped like a tool is not a tool reference.
for (const [file, line] of [
  ["lib/markdown/render.ts", "const link = `${url}?utm_source=md&utm_campaign=superflow_mcp`;"],
  ["components/mcp-2026/content.ts", "export const LINK = \"https://example.com/?utm_campaign=superflow_mcp\";"],
  ["components/mcp-2026/content.ts", "export const LINK = \"https://example.com/?utm_campaign=superflow_mcp_page\";"],
  ["components/mcp-2026/content.ts", "// The localStorage key superflow_session holds the sign-in."],
  ["components/mcp-2026/content.ts", `export const LIST = "superflow_list_comments and superflow_create_comment";`],
]) {
  test(`"${line.trim()}" in ${file} passes`, () => passes({ [file]: line }));
}

// The MCP surfaces are still held to every rule.
for (const [file, line, expected] of [
  ["components/mcp-2026/content.ts", `export const HEAD = "86 tools";`, '("86 tools")'],
  ["components/mcp-2026/content.ts", `export const HEAD = "1 tool for comments";`, '("1 tool")'],
  ["components/mcp-2026/content.ts", `export const HEAD = "40 read tools";`, '("40 read tools")'],
  ["components/mcp-2026/content.ts", `export const HEAD = "46 write tools";`, '("46 write tools")'],
  ["components/mcp-2026/content.ts", `export const HEAD = "40 read-only tools";`, '("40 read-only tools")'],
  ["components/mcp-2026/content.ts", `export const HEAD = "86 task-shaped tools";`, '("86 task-shaped tools")'],
  ["components/mcp-2026/content.ts", `export const HEAD = "(40 read + 46 write)";`, '("40 read + 46 write")'],
  ["app/mcp/page.tsx", `      <p>86 tools</p>`, '("86 tools")'],
  ["lib/markdown/pages/static-pages.ts", `    body: "86 tools",`, '("86 tools")'],
]) {
  test(`a literal count "${line.trim()}" in ${file} fails`, () =>
    fails({ [file]: line }, `${file}:`, "states a tool count as a literal", expected));
}

for (const file of ["components/mcp-2026/content.ts", "lib/markdown/pages/static-pages.ts", "app/mcp/page.tsx"]) {
  test(`an unregistered superflow_get_everything in ${file} fails`, () =>
    fails(
      { [file]: `    // Use superflow_get_everything to read it all.` },
      `${file}:`,
      "names superflow_get_everything, which is not a registered MCP tool",
    ));
}

// Removed tools and the sandbox endpoint are refused across the site.
for (const file of [
  "components/mcp-2026/content.ts",
  "lib/markdown/pages/monitoring-comparison.ts",
  "components/home/Hero.tsx",
]) {
  test(`the removed superflow_post_to_slack in ${file} fails`, () =>
    fails(
      { [file]: `export const SLACK = "Call superflow_post_to_slack";` },
      `${file}:`,
      "names superflow_post_to_slack, a tool the MCP server removed",
    ));
}

for (const file of ["components/mcp-2026/content.ts", "lib/markdown/render.ts", "components/home/Hero.tsx"]) {
  test(`the sandbox endpoint in ${file} fails`, () =>
    fails(
      { [file]: `export const TRY = "https://api.usesuperflow.ai/mcp/try";` },
      `${file}:`,
      "names the no-account sandbox endpoint",
    ));
}

test("a /mcp.md builder that is not found fails closed", () =>
  fails(
    { "lib/markdown/pages/static-pages.ts": (text) => text.replace("function mcpDoc()", "function mcpPageDoc()") },
    "function mcpDoc() not found",
  ));

// The allow marker.
test("a marker with a reason alone on the line above allows that line", () =>
  passes({
    "components/mcp-2026/content.ts": `// check-mcp-tools: allow quoting the old page in the changelog\nexport const OLD = "104 tools";`,
  }));

test("a marker with a reason at the end of a line allows that line", () =>
  passes({
    "components/mcp-2026/content.ts": `export const OLD = "104 tools"; // check-mcp-tools: allow quoting the old page`,
  }));

test("a JSX marker with a reason allows the next line", () =>
  passes({
    "app/mcp/page.tsx": `      {/* check-mcp-tools: allow the 2025 launch post quoted it */}\n      <p>104 tools</p>`,
  }));

test("a marker allows a removed tool name on purpose, site-wide", () =>
  passes({
    "components/home/Hero.tsx": `// check-mcp-tools: allow changelog entry that names the removed tool\nexport const NOTE = "superflow_post_to_slack was removed";`,
  }));

test("a marker's reason is not scanned as copy", () =>
  passes({
    "components/mcp-2026/content.ts": `export const OLD = "104 tools"; // check-mcp-tools: allow the old 104 tools claim, quoted`,
  }));

test("a marker allows one line only", () =>
  fails(
    {
      "components/mcp-2026/content.ts": `// check-mcp-tools: allow quoting the old page\nexport const OLD = "104 tools";\nexport const NEW = "86 tools";`,
    },
    "components/mcp-2026/content.ts:4:",
    '("86 tools")',
  ));

test("a marker with no reason is an error and allows nothing", () =>
  fails(
    { "components/mcp-2026/content.ts": `// check-mcp-tools: allow\nexport const OLD = "104 tools";` },
    "components/mcp-2026/content.ts:2: check-mcp-tools allow marker has no reason",
    "components/mcp-2026/content.ts:3:",
    '("104 tools")',
  ));

test("a JSX marker with no reason is an error", () =>
  fails(
    { "app/mcp/page.tsx": `      {/* check-mcp-tools: allow */}\n      <p>104 tools</p>` },
    "check-mcp-tools allow marker has no reason",
  ));

test("a marker that covers a line breaking no rule is an error", () =>
  fails(
    { "components/mcp-2026/content.ts": `// check-mcp-tools: allow nothing here any more\nexport const NEW = "Comments";` },
    "components/mcp-2026/content.ts:2: check-mcp-tools allow marker covers line 3, which breaks no rule",
  ));
