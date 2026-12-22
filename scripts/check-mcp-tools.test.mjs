// Self-test for scripts/check-mcp-tools.mjs.
//
// Run: npm run test:check-mcp (node --test). It also runs as the
// "mcp-claims-check-self-test" invariant of scripts/score-site-quality.mjs,
// so the pre-commit hook, `prebuild` and CI (site-quality-gate.yml) run it.
//
// Each case builds a small site in a temp folder (the data file, the MCP page
// folders, the /mcp.md builder and its registry, and two other Markdown
// builders), adds one line, and checks it. When the script under test exports
// CHECK_MCP_TOOLS_TAKES_ROOT, its checkMcpTools({ root }) is called in this
// process (typescript loads once, so the file takes a few seconds inside
// score:site). Otherwise, as for an older script, and always for the "CLI"
// cases, the script is copied into the temp site's scripts/ folder (with a
// link to this repo's node_modules) and run as the command, so the exit code
// and output of the real command are tested too.

import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, "check-mcp-tools.mjs");
const checker = await import(pathToFileURL(SCRIPT).href);
const IN_PROCESS = checker.CHECK_MCP_TOOLS_TAKES_ROOT === true;
// The node_modules the script under test loads typescript from, linked into
// each temp site so the copied script finds the same one.
const NODE_MODULES = (() => {
  try {
    return path.dirname(path.dirname(createRequire(SCRIPT).resolve("typescript/package.json")));
  } catch {
    return undefined;
  }
})();

const TOOLS_DATA = `export const MCP_TOOLS = [
  { name: "superflow_list_comments", mode: "read" },
  { name: "superflow_create_comment", mode: "write" },
] as const satisfies readonly McpToolRow[];

export const REMOVED_MCP_TOOLS = [
  "superflow_post_to_slack",
] as const;

export const MCP_TOOL_COUNT: number = MCP_TOOLS.length;
`;

// SLOT is where a case puts its line. An edit can also be a function of the
// file's text, or the whole text of a file the base site does not have.
const BASE_FILES = {
  "components/mcp-2026/tools-data.ts": TOOLS_DATA,
  "components/mcp-2026/content.ts": `export const MCP_INTRO = "Use superflow_list_comments to read comments.";
// SLOT
export const MCP_PAGE_PATH = "/mcp";
`,
  "app/mcp/page.tsx": `export default function Page() {
  return (
    <main>
      {/* SLOT */}
    </main>
  );
}
`,
  "lib/markdown/pages/static-pages.ts": `import { MCP_PAGE_PATH } from "@/components/mcp-2026/content";

function pricingDoc() {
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
  return {
    body: "Free tools.",
    // NEXT_SLOT
  };
}

/** Every non-CMS route, keyed by path. */
export const STATIC_AGENT_DOCS = {
  "/pricing": pricingDoc,
  [MCP_PAGE_PATH]: mcpDoc,
  "/tools": toolsDoc,
};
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
async function runCheck(edits = {}, { cli = !IN_PROCESS } = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "check-mcp-tools-"));
  try {
    for (const [file, text] of Object.entries(BASE_FILES)) {
      mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      writeFileSync(path.join(dir, file), text);
    }
    for (const [key, line] of Object.entries(edits)) {
      const [file, slot = "SLOT"] = key.split("#");
      const full = path.join(dir, file);
      if (!existsSync(full)) {
        mkdirSync(path.dirname(full), { recursive: true });
        writeFileSync(full, line);
        continue;
      }
      const text = readFileSync(full, "utf8");
      const slotLine = text
        .split("\n")
        .find((entry) => [`// ${slot}`, `{/* ${slot} */}`].includes(entry.trim()));
      assert.ok(slotLine !== undefined || typeof line === "function", `no ${slot} in ${file}`);
      writeFileSync(full, typeof line === "function" ? line(text) : text.replace(slotLine, line));
    }
    if (!cli) {
      const { issues } = await checker.checkMcpTools({ root: dir });
      return { code: issues.length > 0 ? 1 : 0, output: issues.join("\n") };
    }
    if (NODE_MODULES) symlinkSync(NODE_MODULES, path.join(dir, "node_modules"), "dir");
    mkdirSync(path.join(dir, "scripts"));
    copyFileSync(SCRIPT, path.join(dir, "scripts/check-mcp-tools.mjs"));
    try {
      const { stdout, stderr } = await run(process.execPath, [path.join(dir, "scripts/check-mcp-tools.mjs")]);
      return { code: 0, output: `${stdout}${stderr}` };
    } catch (error) {
      if (typeof error.code !== "number") throw error;
      return { code: error.code, output: `${error.stdout}${error.stderr}` };
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function passes(edits, options) {
  const { code, output } = await runCheck(edits, options);
  assert.equal(code, 0, `expected the check to pass:\n${output}`);
}

async function failsWith(options, edits, ...expected) {
  const { code, output } = await runCheck(edits, options);
  assert.equal(code, 1, `expected the check to fail:\n${output}`);
  for (const text of expected) assert.ok(output.includes(text), `expected "${text}" in:\n${output}`);
}

function fails(edits, ...expected) {
  return failsWith(undefined, edits, ...expected);
}

describe("scripts/check-mcp-tools.mjs", { concurrency: availableParallelism() }, () => {
  const test = it;

  test("the base site passes", () => passes({}));

  test("the CLI exits 0 on the base site", () => passes({}, { cli: true }));

  test("the CLI exits 1 and prints the problem", () =>
    failsWith(
      { cli: true },
      { "components/mcp-2026/content.ts": `export const HEAD = "86 tools";` },
      "MCP claims check FAILED",
      'components/mcp-2026/content.ts:2: states a tool count as a literal ("86 tools")',
    ));

  test("the CLI exits 1 on a removed tool name", () =>
    failsWith(
      { cli: true },
      { "components/home/Hero.tsx": `export const SLACK = "Call superflow_post_to_slack";` },
      "MCP claims check FAILED",
      "components/home/Hero.tsx:2: names superflow_post_to_slack, a tool the MCP server removed",
    ));

  test("the CLI exits 1 on an unregistered tool name", () =>
    failsWith(
      { cli: true },
      { "components/mcp-2026/content.ts": `export const ALL = "Use superflow_get_everything";` },
      "MCP claims check FAILED",
      "components/mcp-2026/content.ts:2: names superflow_get_everything, which is not a registered MCP tool",
    ));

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

  // The /mcp.md builder is found by parsing, not by its first lone "}".
  test("a lone } inside a template literal in the builder does not end it (count)", () =>
    fails(
      { "lib/markdown/pages/static-pages.ts": '    zcfg: `{\n  "mcpServers": {}\n}\n`,\n    zz: "86 tools",' },
      "lib/markdown/pages/static-pages.ts:",
      '("86 tools")',
    ));

  test("a lone } inside a template literal in the builder does not end it (tool name)", () =>
    fails(
      {
        "lib/markdown/pages/static-pages.ts":
          '    zcfg: `{\n  "mcpServers": {}\n}\n`,\n    zz: "Use superflow_get_everything",',
      },
      "names superflow_get_everything, which is not a registered MCP tool",
    ));

  test("a builder closed with }; does not widen into the next builder", () =>
    passes({
      "lib/markdown/pages/static-pages.ts": (text) =>
        text
          .replace("    // SLOT\n  };\n}\n", "    // SLOT\n  };\n};\n")
          .replace("    // NEXT_SLOT", '    compared: "We compared 12 tools side by side",'),
    }));

  test("a builder closed with a } and a trailing space does not widen into the next builder", () =>
    passes({
      "lib/markdown/pages/static-pages.ts": (text) =>
        text
          .replace("    // SLOT\n  };\n}\n", "    // SLOT\n  };\n} \n")
          .replace("    // NEXT_SLOT", '    compared: "We compared 12 tools side by side",'),
    }));

  // Content moved out of the builder is still checked.
  test("a same-file helper the builder calls is checked", () =>
    fails(
      {
        "lib/markdown/pages/static-pages.ts": (text) =>
          text
            .replace("    // SLOT", "    extra: mcpExtraFacts(),")
            .replace(
              "/** /mcp */",
              'function mcpExtraFacts() { return [{ value: "86 tools, 40 read + 46 write; try superflow_get_everything" }] }\n\n/** /mcp */',
            ),
      },
      '("86 tools")',
      "names superflow_get_everything, which is not a registered MCP tool",
    ));

  test("a Markdown file the builder imports is checked", () =>
    fails(
      {
        "lib/markdown/pages/mcp-extra.ts": 'export function mcpExtraSection() {\n  return { body: "86 tools" };\n}\n',
        "lib/markdown/pages/static-pages.ts": (text) =>
          text
            .replace('import { MCP_PAGE_PATH }', 'import { mcpExtraSection } from "./mcp-extra";\nimport { MCP_PAGE_PATH }')
            .replace("    // SLOT", "    extra: mcpExtraSection(),"),
      },
      "lib/markdown/pages/mcp-extra.ts:2:",
      '("86 tools")',
    ));

  test("a builder in a new file, registered for the /mcp path, is checked", () =>
    fails(
      {
        "lib/markdown/pages/mcp-v2.ts":
          'export function mcpDocV2() {\n  return { body: "86 tools, try superflow_get_everything" };\n}\n',
        "lib/markdown/pages/static-pages.ts": (text) =>
          text
            .replace('import { MCP_PAGE_PATH }', 'import { mcpDocV2 } from "./mcp-v2";\nimport { MCP_PAGE_PATH }')
            .replace("[MCP_PAGE_PATH]: mcpDoc,", "[MCP_PAGE_PATH]: mcpDocV2,"),
      },
      "lib/markdown/pages/mcp-v2.ts:2:",
      '("86 tools")',
      "names superflow_get_everything",
    ));

  test("a Markdown file the builder does not reach is not held to the count rules", () =>
    passes({ "lib/markdown/pages/other-extra.ts": 'export const OTHER = "We compared 12 tools side by side";\n' }));

  test("a registry with no /mcp entry fails closed", () =>
    fails(
      { "lib/markdown/pages/static-pages.ts": (text) => text.replace("  [MCP_PAGE_PATH]: mcpDoc,\n", "") },
      "STATIC_AGENT_DOCS has no [MCP_PAGE_PATH] entry",
    ));

  // A marker counts only in a real comment.
  test("a marker inside a string literal allows nothing", () =>
    fails(
      { "components/mcp-2026/content.ts": `export const A = "86 tools check-mcp-tools: allow quoting the old page";` },
      "check-mcp-tools allow marker is not in a comment",
      '("86 tools")',
    ));

  test("a marker inside a string literal does not hide a tool name after it", () =>
    fails(
      {
        "components/mcp-2026/content.ts": `export const A = "check-mcp-tools: allow quoting it superflow_get_everything";`,
      },
      "names superflow_get_everything, which is not a registered MCP tool",
    ));

  test("a marker in JSX text allows nothing", () =>
    fails(
      { "app/mcp/page.tsx": `      <p>86 tools check-mcp-tools: allow quoting the old page</p>` },
      "check-mcp-tools allow marker is not in a comment",
      '("86 tools")',
    ));

  test("a // marker line in JSX text does not cover the next line", () =>
    fails(
      { "app/mcp/page.tsx": `      // check-mcp-tools: allow quoting the old page\n      <p>104 tools</p>` },
      "check-mcp-tools allow marker is not in a comment",
      '("104 tools")',
    ));

  test("a marker line inside a template literal does not cover the next line", () =>
    fails(
      {
        "components/mcp-2026/content.ts":
          "export const T = `\n// check-mcp-tools: allow quoting the old page\n86 tools\n`;",
      },
      "check-mcp-tools allow marker is not in a comment",
      '("86 tools")',
    ));

  test("a block comment marker before code covers that line and the code is still scanned", () =>
    passes({
      "components/mcp-2026/content.ts": `/* check-mcp-tools: allow quoting the old page */ export const OLD = "104 tools";`,
    }));

  test("a marker with a one-word reason is an error", () =>
    fails(
      { "components/mcp-2026/content.ts": `// check-mcp-tools: allow x\nexport const OLD = "104 tools";` },
      "check-mcp-tools allow marker has too short a reason",
      '("104 tools")',
    ));

  // CRLF line ends.
  test("a CRLF builder is still found and checked", () =>
    fails(
      {
        "lib/markdown/pages/static-pages.ts": (text) =>
          text.replace("    // SLOT", '    zz: "86 tools",').replace(/\n/g, "\r\n"),
      },
      "lib/markdown/pages/static-pages.ts:",
      '("86 tools")',
    ));

  test("a clean CRLF builder passes", () =>
    passes({ "lib/markdown/pages/static-pages.ts": (text) => text.replace(/\n/g, "\r\n") }));

  // The walk follows every way a name can reach the /mcp.md builder.
  const importInto = (line) => (text) =>
    text.replace('import { MCP_PAGE_PATH }', `${line}\nimport { MCP_PAGE_PATH }`);
  const useInBuilder = (expr) => (text) => text.replace("    // SLOT", `    extra: ${expr},`);
  const both = (...edits) => (text) => edits.reduce((out, edit) => edit(out), text);
  const FACTS = 'export function mcpExtraFacts() {\n  return [{ value: "86 tools" }];\n}\n';

  test("R7: a name re-exported with export { x } from is followed", () =>
    fails(
      {
        "lib/markdown/pages/mcpx/facts.ts": FACTS,
        "lib/markdown/pages/mcpx/index.ts": 'export { mcpExtraFacts } from "./facts";\n',
        "lib/markdown/pages/static-pages.ts": both(
          importInto('import { mcpExtraFacts } from "./mcpx";'),
          useInBuilder("mcpExtraFacts()"),
        ),
      },
      "lib/markdown/pages/mcpx/facts.ts:2:",
      '("86 tools")',
    ));

  test("R7b: a name re-exported with export * from is followed", () =>
    fails(
      {
        "lib/markdown/pages/mcpx/facts.ts": FACTS,
        "lib/markdown/pages/mcpx/index.ts": 'export * from "./facts";\n',
        "lib/markdown/pages/static-pages.ts": both(
          importInto('import { mcpExtraFacts } from "./mcpx";'),
          useInBuilder("mcpExtraFacts()"),
        ),
      },
      "lib/markdown/pages/mcpx/facts.ts:2:",
      '("86 tools")',
    ));

  test("R7c: a local export { a as b } is followed", () =>
    fails(
      {
        "lib/markdown/pages/mcp-extra.ts":
          'function a() {\n  return [{ value: "86 tools" }];\n}\nexport { a as mcpExtraFacts };\n',
        "lib/markdown/pages/static-pages.ts": both(
          importInto('import { mcpExtraFacts } from "./mcp-extra";'),
          useInBuilder("mcpExtraFacts()"),
        ),
      },
      "lib/markdown/pages/mcp-extra.ts:2:",
      '("86 tools")',
    ));

  test("R8: a destructured const the builder uses is followed", () =>
    fails(
      {
        "lib/markdown/pages/static-pages.ts": both(
          (text) =>
            text.replace("/** /mcp */", 'const { extra: MCP_EXTRA } = { extra: [{ value: "86 tools" }] };\n\n/** /mcp */'),
          useInBuilder("MCP_EXTRA"),
        ),
      },
      '("86 tools")',
    ));

  test("R9: a JSON file the builder imports is scanned whole", () =>
    fails(
      {
        "lib/markdown/pages/mcp-extra.json": '[{ "value": "86 tools" }]\n',
        "lib/markdown/pages/static-pages.ts": both(
          importInto('import MCP_EXTRA from "./mcp-extra.json";'),
          useInBuilder("MCP_EXTRA"),
        ),
      },
      "lib/markdown/pages/mcp-extra.json:1:",
      '("86 tools")',
    ));

  test("R11: an enum the builder uses is followed", () =>
    fails(
      {
        "lib/markdown/pages/static-pages.ts": both(
          (text) => text.replace("/** /mcp */", 'enum McpCopy { Head = "86 tools" }\n\n/** /mcp */'),
          useInBuilder("McpCopy.Head"),
        ),
      },
      '("86 tools")',
    ));

  test("R17: a lib/ file the MCP page re-exports from is followed", () =>
    fails(
      {
        "lib/markdown/mcp-copy.ts": 'export const MCP_HEAD = "86 tools";\n',
        "components/mcp-2026/content.ts": 'export { MCP_HEAD } from "@/lib/markdown/mcp-copy";',
      },
      "lib/markdown/mcp-copy.ts:1:",
      '("86 tools")',
    ));

  test("a lib/ file the MCP page imports from is followed", () =>
    fails(
      {
        "lib/markdown/mcp-copy.ts": 'export const MCP_HEAD = "86 tools";\n',
        "components/mcp-2026/content.ts": 'import { MCP_HEAD } from "@/lib/markdown/mcp-copy";',
      },
      "lib/markdown/mcp-copy.ts:1:",
      '("86 tools")',
    ));

  test("only what is reached in a followed lib/ file is held to the count rules", () =>
    passes({
      "lib/markdown/mcp-copy.ts": 'export const MCP_HEAD = "Comments";\nexport const OTHER = "We compared 12 tools side by side";\n',
      "components/mcp-2026/content.ts": 'import { MCP_HEAD } from "@/lib/markdown/mcp-copy";',
    }));

  test("a name the walk cannot find in its file fails closed: the whole file is scanned", () =>
    fails(
      {
        "lib/markdown/pages/mcp-extra.ts": 'const made = () => [{ value: "86 tools" }];\nexport default made;\n',
        "lib/markdown/pages/static-pages.ts": both(
          importInto('import { mcpMissing } from "./mcp-extra";'),
          useInBuilder("mcpMissing"),
        ),
      },
      "lib/markdown/pages/mcp-extra.ts:1:",
      '("86 tools")',
    ));

  test("an import of a local file that does not exist fails closed", () =>
    fails(
      {
        "lib/markdown/pages/static-pages.ts": both(
          importInto('import { mcpExtraFacts } from "./not-there";'),
          useInBuilder("mcpExtraFacts()"),
        ),
      },
      "mcpExtraFacts comes from ./not-there, which the MCP surface walk cannot find",
    ));

  // CSS: a comment inside a string is not a comment.
  test("a marker inside a CSS content: string allows nothing", () =>
    fails(
      {
        "components/mcp-2026/McpPage.module.css":
          '.zz::after { content: "/* check-mcp-tools: allow quoting the old page */ 86 tools"; }\n',
      },
      "check-mcp-tools allow marker is not in a comment",
      '("86 tools")',
    ));

  test("a marker in a real CSS comment allows the next line", () =>
    passes({
      "components/mcp-2026/McpPage.module.css":
        '/* check-mcp-tools: allow quoting the old launch page */\n.zz::after { content: "104 tools"; }\n',
    }));
});
