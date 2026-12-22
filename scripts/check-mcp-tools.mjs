#!/usr/bin/env node
/**
 * MCP claims gate: the /mcp page and its Markdown copy (/mcp.md) may only
 * promise what the Superflow MCP server does.
 *
 * The list of tools the server registers, and the ones it removed, is copied
 * into components/mcp-2026/tools-data.ts (this repo cannot import the MCP
 * package).
 *
 * The MCP surfaces are components/mcp-2026/, app/mcp/ and the /mcp.md builder,
 * which is the mcpDoc() function in lib/markdown/pages/static-pages.ts (only
 * that function: the rest of the file builds other pages). On those lines
 * the check fails when a line:
 *
 *   1. names a `superflow_<verb>_<noun>` tool that is not in the data file
 *      (a name with one part after the prefix, like superflow_mcp or
 *      superflow_session, or one right after "=", like a query value, is not
 *      read as a tool name),
 *   2. states a tool count as a literal number ("86 tools", "40 read tools",
 *      "46 write tools", "40 read + 46 write") in place of deriving it from
 *      the data file.
 *
 * Across components/, lib/ and app/ it also fails when a line:
 *
 *   3. names a tool the server removed, since a removed tool is never offered
 *      anywhere on the site,
 *   4. names the no-account sandbox endpoint (mcp/try), which answers 404.
 *
 * To allow one line on purpose, put a marker with a reason on that line, or
 * alone on the line above it:
 *
 *   // check-mcp-tools: allow <reason>
 *   {/* check-mcp-tools: allow <reason> *\/}
 *   <!-- check-mcp-tools: allow <reason> -->
 *
 * A marker with code before it on its line covers that line; a marker alone on
 * its line covers the next one. A marker with no reason, or one that covers a
 * line with nothing to allow, is itself an error.
 *
 * It runs inside `scripts/score-site-quality.mjs` (the pre-commit hook, the
 * `prebuild` step and CI), and on its own:
 *
 *   node scripts/check-mcp-tools.mjs
 *   node scripts/check-mcp-tools.mjs --source ../superflow-mcp
 *
 * `--source` also compares the data file with a checkout of the MCP package
 * (docs/tools.md and REMOVED_TOOLS in src/tools/index.ts). Use it when
 * resyncing the copy.
 *
 * Its self-test is scripts/check-mcp-tools.test.mjs (`npm run test:check-mcp`).
 * It also runs as the "mcp-claims-check-self-test" invariant of
 * scripts/score-site-quality.mjs, so the same three places run it.
 */

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const MCP_TOOLS_DATA_FILE = "components/mcp-2026/tools-data.ts";

/**
 * MCP surfaces: every rule applies. A string is a file or a folder; an object
 * is one top-level function in a file, from its `function` line to the first
 * line after it that is a lone `}`.
 */
export const MCP_SURFACE_TARGETS = [
  "components/mcp-2026",
  "app/mcp",
  { path: "lib/markdown/pages/static-pages.ts", fn: "mcpDoc" },
];

/** Scanned for removed tool names and the sandbox endpoint only. */
const SITE_WIDE_TARGETS = ["components", "lib", "app"];

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".json",
  ".md",
  ".mdx",
  ".txt",
  ".css",
]);

/** Any `superflow_` name. Removed names are refused wherever they appear. */
const TOOL_NAME = /\bsuperflow_[a-z0-9_]+\b/g;

/**
 * The shape of a tool name, `superflow_<verb>_<noun>`: every tool the server
 * registers or removed has at least two parts after the prefix. One part
 * (superflow_mcp, superflow_session) is a campaign, a key or a package.
 */
const TOOL_NAME_SHAPE = /^superflow_[a-z0-9]+_[a-z0-9]/;

/**
 * A number followed by "tools" (or "tool"), with at most the qualifiers a tool
 * count is written with in between ("104 task-shaped tools", "40 read tools",
 * "40 read-only tools", "46 write tools").
 */
const LITERAL_TOOL_COUNT =
  /\b\d[\d,]*\+?\s+(?:(?:task-shaped|read-only|read|write|mcp|superflow|callable|built-in|total)\s+)*tools?\b/i;

/** A read and write split written out: "40 read + 46 write", "40 read and 46 write". */
const LITERAL_MODE_PAIR =
  /\b\d[\d,]*\+?\s+(?:read-only|read)\s*(?:\+|&|,|\/|and)\s*\d[\d,]*\+?\s+write\b/i;

/** The removed sandbox endpoint, as a URL path. */
const SANDBOX_ENDPOINT = /\bmcp\/try\b/;

/** `check-mcp-tools: allow <reason>`, in any comment style. */
const ALLOW_MARKER = /check-mcp-tools:\s*allow\b(.*)$/;

/** Comment openers: a marker with only these before it is alone on its line. */
const COMMENT_OPENERS = /\/\/|\/\*|<!--|[{*\s]/g;

/** Comment closers, stripped from the end of a marker's reason. */
const COMMENT_CLOSERS = /(?:\*\/|-->|[}\s])+$/;

async function listTextFiles(relPath) {
  const full = path.join(root, relPath);
  const info = await stat(full);
  if (info.isFile()) return TEXT_EXTENSIONS.has(path.extname(full)) ? [relPath] : [];
  const out = [];
  const entries = await readdir(full, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    out.push(...(await listTextFiles(path.join(relPath, entry.name))));
  }
  return out;
}

/** The text between `export const <name> = [` and the closing `] as const`. */
function arrayBlock(source, constName) {
  const start = source.indexOf(`export const ${constName} = [`);
  if (start === -1) return null;
  const end = source.indexOf("] as const", start);
  if (end === -1) return null;
  return source.slice(source.indexOf("[", start) + 1, end);
}

/**
 * Read the data file as text. Fails closed: any line inside either list that
 * is not exactly one entry is an error, so a reformat cannot hide a tool.
 */
export function parseToolsData(source) {
  const errors = [];
  const tools = new Map();
  const removed = new Set();

  const toolsBlock = arrayBlock(source, "MCP_TOOLS");
  if (toolsBlock === null) {
    errors.push("MCP_TOOLS list not found");
  } else {
    for (const raw of toolsBlock.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      const match = /^\{ name: "(superflow_[a-z0-9_]+)", mode: "(read|write)" \},$/.exec(line);
      if (!match) {
        errors.push(`MCP_TOOLS line not understood: ${line}`);
      } else if (tools.has(match[1])) {
        errors.push(`MCP_TOOLS lists ${match[1]} twice`);
      } else {
        tools.set(match[1], match[2]);
      }
    }
  }

  const removedBlock = arrayBlock(source, "REMOVED_MCP_TOOLS");
  if (removedBlock === null) {
    errors.push("REMOVED_MCP_TOOLS list not found");
  } else {
    for (const raw of removedBlock.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      const match = /^"(superflow_[a-z0-9_]+)",$/.exec(line);
      if (!match) {
        errors.push(`REMOVED_MCP_TOOLS line not understood: ${line}`);
      } else if (removed.has(match[1])) {
        errors.push(`REMOVED_MCP_TOOLS lists ${match[1]} twice`);
      } else {
        removed.add(match[1]);
      }
    }
  }

  if (toolsBlock !== null && tools.size === 0) errors.push("MCP_TOOLS is empty");
  if (removedBlock !== null && removed.size === 0) errors.push("REMOVED_MCP_TOOLS is empty");
  for (const name of removed) {
    if (tools.has(name)) errors.push(`${name} is in both MCP_TOOLS and REMOVED_MCP_TOOLS`);
  }

  return { tools, removed, errors };
}

/** Whether a `superflow_` name at `index` in `line` reads as a tool reference. */
function isToolReference(name, line, index) {
  return TOOL_NAME_SHAPE.test(name) && line[index - 1] !== "=";
}

/** What a line breaks, before any allow marker is applied. */
function lineIssues(line, { tools, removed, everyRule }) {
  const issues = [];
  for (const match of line.matchAll(TOOL_NAME)) {
    const name = match[0];
    if (removed.has(name)) {
      issues.push(`names ${name}, a tool the MCP server removed`);
    } else if (everyRule && !tools.has(name) && isToolReference(name, line, match.index)) {
      issues.push(`names ${name}, which is not a registered MCP tool`);
    }
  }
  if (SANDBOX_ENDPOINT.test(line)) {
    issues.push("names the no-account sandbox endpoint, which the MCP server does not serve");
  }
  if (everyRule) {
    const count = LITERAL_TOOL_COUNT.exec(line) ?? LITERAL_MODE_PAIR.exec(line);
    if (count) {
      issues.push(`states a tool count as a literal ("${count[0]}"); derive it from ${MCP_TOOLS_DATA_FILE}`);
    }
  }
  return issues;
}

/**
 * The allow markers in a file, by the index of the line each one covers.
 * A marker with no reason covers nothing and is reported.
 */
function allowMarkers(relPath, lines) {
  const covers = new Map();
  const issues = [];
  lines.forEach((line, index) => {
    const marker = ALLOW_MARKER.exec(line);
    if (!marker) return;
    const where = `${relPath}:${index + 1}`;
    const reason = marker[1].replace(COMMENT_CLOSERS, "").trim();
    if (!/[a-z]/i.test(reason)) {
      issues.push(`${where}: check-mcp-tools allow marker has no reason; write "check-mcp-tools: allow <reason>"`);
      return;
    }
    const alone = line.slice(0, marker.index).replace(COMMENT_OPENERS, "") === "";
    covers.set(alone ? index + 1 : index, where);
  });
  return { covers, issues };
}

/** `everyRule(index)` says whether a line is on an MCP surface. */
function scanFile(relPath, text, { tools, removed, everyRule }) {
  const lines = text.split("\n");
  const markers = allowMarkers(relPath, lines);
  const issues = [...markers.issues];
  lines.forEach((line, index) => {
    // The marker's own text (its reason) is not copy, so it is not scanned.
    const marker = ALLOW_MARKER.exec(line);
    const copy = marker ? line.slice(0, marker.index) : line;
    const found = lineIssues(copy, { tools, removed, everyRule: everyRule(index) });
    const cover = markers.covers.get(index);
    if (cover !== undefined) {
      if (found.length === 0) {
        issues.push(`${cover}: check-mcp-tools allow marker covers line ${index + 1}, which breaks no rule; remove it`);
      }
      return;
    }
    issues.push(...found.map((issue) => `${relPath}:${index + 1}: ${issue}`));
  });
  return issues;
}

/**
 * The lines (0-based, inclusive) of a top-level function: its `function` line
 * to the first lone `}` after it. Null when it is not there.
 */
function functionLines(text, fn) {
  const lines = text.split("\n");
  const opener = new RegExp(`^(?:export\\s+)?(?:async\\s+)?function\\s+${fn}\\s*\\(`);
  const start = lines.findIndex((line) => opener.test(line));
  if (start === -1) return null;
  const end = lines.findIndex((line, index) => index > start && line === "}");
  if (end === -1) return null;
  return { start, end };
}

/** Compare the data file with a checkout of the MCP package. */
async function compareWithSource(sourceDir, { tools, removed }) {
  const issues = [];
  const docs = await readFile(path.join(sourceDir, "docs/tools.md"), "utf8");
  const index = await readFile(path.join(sourceDir, "src/tools/index.ts"), "utf8");

  const sourceTools = new Map();
  for (const line of docs.split("\n")) {
    const match = /^\| \[`(superflow_[a-z0-9_]+)`\]\([^)]*\) \| [^|]* \| (yes|no) \|/.exec(line);
    if (match) sourceTools.set(match[1], match[2] === "yes" ? "read" : "write");
  }
  if (sourceTools.size === 0) issues.push("no tool rows found in the source docs/tools.md");

  const sourceRemoved = new Set();
  const removedStart = index.indexOf("export const REMOVED_TOOLS");
  const removedEnd = removedStart === -1 ? -1 : index.indexOf("\n};", removedStart);
  if (removedEnd === -1) {
    issues.push("REMOVED_TOOLS not found in the source src/tools/index.ts");
  } else {
    for (const match of index.slice(removedStart, removedEnd).matchAll(/^\s+(superflow_[a-z0-9_]+):/gm)) {
      sourceRemoved.add(match[1]);
    }
  }

  for (const [name, mode] of sourceTools) {
    if (!tools.has(name)) issues.push(`${name} is registered by the server but missing from MCP_TOOLS`);
    else if (tools.get(name) !== mode) issues.push(`${name} is "${mode}" in the source, "${tools.get(name)}" here`);
  }
  for (const name of tools.keys()) {
    if (!sourceTools.has(name)) issues.push(`${name} is in MCP_TOOLS but the server does not register it`);
  }
  for (const name of sourceRemoved) {
    if (!removed.has(name)) issues.push(`${name} was removed by the server but is missing from REMOVED_MCP_TOOLS`);
  }
  for (const name of removed) {
    if (!sourceRemoved.has(name)) issues.push(`${name} is in REMOVED_MCP_TOOLS but not in the source's REMOVED_TOOLS`);
  }
  return issues;
}

/**
 * Run the check. Returns the issues found and what was scanned; never throws
 * for a claim problem, only for an unreadable required file.
 */
export async function checkMcpTools({ sourceDir } = {}) {
  const issues = [];
  let dataSource;
  try {
    dataSource = await readFile(path.join(root, MCP_TOOLS_DATA_FILE), "utf8");
  } catch {
    return { issues: [`${MCP_TOOLS_DATA_FILE} is missing`], files: 0, tools: 0, read: 0, write: 0, removed: 0 };
  }

  const data = parseToolsData(dataSource);
  issues.push(...data.errors.map((error) => `${MCP_TOOLS_DATA_FILE}: ${error}`));

  // file -> null (every line is a surface) or the { start, end } lines that are.
  const surfaceFiles = new Map();
  for (const target of MCP_SURFACE_TARGETS) {
    if (typeof target === "string") {
      let files = [];
      try {
        files = await listTextFiles(target);
      } catch {
        issues.push(`MCP surface ${target} not found`);
      }
      if (files.length === 0) issues.push(`MCP surface ${target} has no text files to scan`);
      for (const file of files) surfaceFiles.set(file, null);
      continue;
    }
    let text;
    try {
      text = await readFile(path.join(root, target.path), "utf8");
    } catch {
      issues.push(`MCP surface ${target.path} not found`);
      continue;
    }
    const range = functionLines(text, target.fn);
    if (range === null) {
      issues.push(
        `MCP surface ${target.path}: function ${target.fn}() not found; if the /mcp.md builder moved, update MCP_SURFACE_TARGETS in scripts/check-mcp-tools.mjs`,
      );
      continue;
    }
    surfaceFiles.set(target.path, range);
  }

  const allFiles = new Set(surfaceFiles.keys());
  for (const target of SITE_WIDE_TARGETS) {
    for (const file of await listTextFiles(target)) allFiles.add(file);
  }
  allFiles.delete(MCP_TOOLS_DATA_FILE);

  for (const file of [...allFiles].sort()) {
    const text = await readFile(path.join(root, file), "utf8");
    const range = surfaceFiles.get(file);
    const everyRule =
      range === undefined
        ? () => false
        : range === null
          ? () => true
          : (index) => index >= range.start && index <= range.end;
    issues.push(...scanFile(file, text, { tools: data.tools, removed: data.removed, everyRule }));
  }

  if (sourceDir) {
    try {
      const drift = await compareWithSource(path.resolve(sourceDir), data);
      issues.push(...drift.map((issue) => `${MCP_TOOLS_DATA_FILE} is out of step with the MCP package: ${issue}`));
    } catch (error) {
      issues.push(`could not read the MCP package at ${sourceDir}: ${error.message}`);
    }
  }

  const read = [...data.tools.values()].filter((mode) => mode === "read").length;
  return {
    issues,
    files: allFiles.size,
    surfaceFiles: surfaceFiles.size,
    tools: data.tools.size,
    read,
    write: data.tools.size - read,
    removed: data.removed.size,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const sourceIndex = args.indexOf("--source");
  const sourceDir = sourceIndex === -1 ? undefined : args[sourceIndex + 1];
  if (sourceIndex !== -1 && !sourceDir) {
    console.error("--source needs the path to a superflow-mcp checkout");
    process.exit(2);
  }

  const result = await checkMcpTools({ sourceDir });
  if (result.issues.length > 0) {
    console.error(`MCP claims check FAILED: ${result.issues.length} problem(s)`);
    for (const issue of result.issues) console.error(`  ${issue}`);
    console.error(
      'To allow one line on purpose, add "check-mcp-tools: allow <reason>" in a comment on it or alone on the line above.',
    );
    process.exit(1);
  }
  console.log(
    `MCP claims check passed: ${result.tools} registered tools (${result.read} read, ${result.write} write), ` +
      `${result.removed} removed names, ${result.surfaceFiles} MCP surface files and ${result.files} site files scanned` +
      (sourceDir ? `, data file matches ${sourceDir}` : ""),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
