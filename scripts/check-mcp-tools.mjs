#!/usr/bin/env node
/**
 * MCP claims gate: the /mcp page and its Markdown copy (/mcp.md) may only
 * promise what the Superflow MCP server does.
 *
 * The list of tools the server registers, and the ones it removed, is copied
 * into components/mcp-2026/tools-data.ts (this repo cannot import the MCP
 * package).
 *
 * The MCP surfaces are components/mcp-2026/ and app/mcp/ (every line), the
 * /mcp.md builder (the entry for MCP_PAGE_PATH in STATIC_AGENT_DOCS in
 * lib/markdown/pages/static-pages.ts, mcpDoc() today), and what those use. The
 * files are parsed with TypeScript, and the walk follows each name the builder
 * uses, and each import or re-export of the two folders into lib/, to its
 * declaration: in the same file (functions, consts including destructured
 * ones, enums, classes, types) or in another file in the repo through imports,
 * `export ... from`, `export *` and `export { a as b }`, until none is new. It
 * fails closed: a name it cannot find in the file it points to puts that whole
 * file on the surface, a file it cannot parse (JSON, Markdown, CSS) is scanned
 * whole, and an import of a local path that does not exist is an error. What
 * the two folders import from other components/ folders (the site nav, pricing
 * data) is shared with every page and is not followed. The other builders are
 * not MCP surfaces. A registry with no /mcp entry, or a builder that cannot be
 * found, fails the check. On the MCP surfaces the check fails when a line:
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
 * To allow one line on purpose, put a marker with a reason in a real comment
 * on that line, or in a comment alone on the line above it:
 *
 *   // check-mcp-tools: allow <reason>
 *   {/* check-mcp-tools: allow <reason> *\/}
 *   <!-- check-mcp-tools: allow <reason> -->   (Markdown files)
 *
 * In code a comment is found by parsing (in CSS, strings are skipped), so
 * marker text in a string, a template literal or JSX text is not a comment: it allows nothing and is an
 * error, since a reader would see it. The marker comment is not scanned; the
 * rest of its line is. A marker with code on its line covers that line (all of
 * its problems); a marker alone on its line covers the next one. A marker
 * whose reason is shorter than 12 characters and 3 words, or one that covers a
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

import { existsSync, readFileSync, statSync } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * checkMcpTools takes `{ root }`, the site to check (default: this repo). The
 * self-test checks small temp sites in one process through it, which keeps it
 * to a few seconds inside score:site.
 */
export const CHECK_MCP_TOOLS_TAKES_ROOT = true;

export const MCP_TOOLS_DATA_FILE = "components/mcp-2026/tools-data.ts";

/**
 * MCP surfaces: every rule applies to every line of these files and folders.
 */
export const MCP_SURFACE_TARGETS = ["components/mcp-2026", "app/mcp"];

/**
 * Where /mcp.md is built: the entry for MCP_PAGE_PATH in the STATIC_AGENT_DOCS
 * registry. Its builder (mcpDoc today) and every declaration the builder uses,
 * in its own file or imported from another one under components/, lib/ or
 * app/, and so on until none is new, are MCP surfaces too. The file is parsed,
 * so a brace inside a string or template literal cannot end the builder early
 * and a helper moved out of it is still checked. No entry, or a builder that
 * cannot be found, fails the check.
 */
export const MCP_MARKDOWN_BUILDER = {
  path: "lib/markdown/pages/static-pages.ts",
  registry: "STATIC_AGENT_DOCS",
  key: "MCP_PAGE_PATH",
};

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

/** The allow marker, wherever its text appears. Only one in a real comment counts. */
const ALLOW_MARKER = /check-mcp-tools:\s*allow\b/g;

/** A marker's reason needs at least this many characters or words. */
const MIN_REASON_CHARS = 12;
const MIN_REASON_WORDS = 3;

const SCRIPT_KINDS = new Map([
  [".ts", ts.ScriptKind.TS],
  [".tsx", ts.ScriptKind.TSX],
  [".js", ts.ScriptKind.JS],
  [".mjs", ts.ScriptKind.JS],
]);

/** Comments in files that are not parsed as code. */
const TEXT_COMMENTS = new Map([
  [".md", /<!--[\s\S]*?-->/g],
  [".mdx", /<!--[\s\S]*?-->|\{\s*\/\*[\s\S]*?\*\/\s*\}/g],
  // Strings are matched too, so a comment inside one (a `content:` value) is skipped.
  [".css", /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\*[\s\S]*?\*\//g],
]);

async function listTextFiles(root, relPath) {
  const full = path.join(root, relPath);
  const info = await stat(full);
  if (info.isFile()) return TEXT_EXTENSIONS.has(path.extname(full)) ? [relPath] : [];
  const out = [];
  const entries = await readdir(full, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    out.push(...(await listTextFiles(root, path.join(relPath, entry.name))));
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

/** A file's lines (without line ends) and the offset each starts at. */
function splitLines(text) {
  const lines = [];
  const starts = [];
  let start = 0;
  for (;;) {
    const end = text.indexOf("\n", start);
    const line = text.slice(start, end === -1 ? text.length : end);
    lines.push(line.endsWith("\r") ? line.slice(0, -1) : line);
    starts.push(start);
    if (end === -1) break;
    start = end + 1;
  }
  const lineOf = (offset) => {
    let low = 0;
    let high = starts.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (starts[mid] <= offset) low = mid;
      else high = mid - 1;
    }
    return low;
  };
  return { lines, starts, lineOf };
}

function parseSource(relPath, text) {
  const kind = SCRIPT_KINDS.get(path.extname(relPath));
  return kind === undefined ? null : ts.createSourceFile(relPath, text, ts.ScriptTarget.Latest, true, kind);
}

/** Every token of a parsed file, in order (JSX text included). */
function tokensOf(sourceFile) {
  const tokens = [];
  const visit = (node) => {
    const children = node.getChildren(sourceFile);
    if (children.length === 0) tokens.push(node);
    else children.forEach(visit);
  };
  visit(sourceFile);
  return tokens;
}

/**
 * The real comments of a file, as { pos, end } offsets. In code only trivia
 * between tokens counts, so text in a string, a template literal or JSX text
 * is never a comment.
 */
function commentsOf(relPath, text, sourceFile) {
  if (sourceFile) {
    const found = new Map();
    const tokens = tokensOf(sourceFile);
    tokens.forEach((token, index) => {
      if (token.kind === ts.SyntaxKind.JsxText) return;
      const from = index === 0 ? 0 : tokens[index - 1].end;
      const to = token.getStart(sourceFile);
      if (from >= to) return;
      const ranges = [
        ...(ts.getLeadingCommentRanges(text, from) ?? []),
        ...(ts.getTrailingCommentRanges(text, from) ?? []),
      ];
      for (const range of ranges) {
        if (range.pos >= from && range.end <= to) found.set(range.pos, { pos: range.pos, end: range.end });
      }
    });
    return [...found.values()].sort((a, b) => a.pos - b.pos);
  }
  const pattern = TEXT_COMMENTS.get(path.extname(relPath));
  if (!pattern) return [];
  return [...text.matchAll(pattern)]
    .filter((match) => !/^["']/.test(match[0]))
    .map((match) => ({ pos: match.index, end: match.index + match[0].length }));
}

/**
 * The allow markers in a file. Returns the line each covers, the spans of the
 * marker comments (not scanned as copy) and the markers that are errors: one
 * outside a real comment (a reader would see it), or one with a short reason.
 */
function allowMarkers(relPath, text, split, sourceFile) {
  const covers = new Map();
  const hidden = [];
  const issues = [];
  if (!text.includes("check-mcp-tools")) return { covers, hidden, issues };
  const comments = commentsOf(relPath, text, sourceFile);
  for (const match of text.matchAll(ALLOW_MARKER)) {
    const markerLine = split.lineOf(match.index);
    const where = `${relPath}:${markerLine + 1}`;
    const comment = comments.find((range) => range.pos <= match.index && match.index < range.end);
    if (!comment) {
      issues.push(
        `${where}: check-mcp-tools allow marker is not in a comment, so it allows nothing and readers would see it`,
      );
      continue;
    }
    hidden.push(comment);
    const reason = text
      .slice(match.index + match[0].length, comment.end)
      .replace(/(?:\*\/|-->)\s*\}?$/, "")
      .replace(/\s+/g, " ")
      .trim();
    const words = reason.split(" ").filter((word) => /[a-z0-9]/i.test(word)).length;
    if (reason.length < MIN_REASON_CHARS && words < MIN_REASON_WORDS) {
      issues.push(
        `${where}: check-mcp-tools allow marker has ${words === 0 ? "no reason" : "too short a reason"} ` +
          `(at least ${MIN_REASON_CHARS} characters or ${MIN_REASON_WORDS} words); write "check-mcp-tools: allow <reason>"`,
      );
      continue;
    }
    // Alone: nothing but the comment (and the braces of a JSX comment) on its lines.
    const first = split.lineOf(comment.pos);
    const last = split.lineOf(comment.end - 1);
    const before = text.slice(split.starts[first], comment.pos);
    const after = split.lines[last].slice(comment.end - split.starts[last]);
    const alone = `${before}${after}`.replace(/\s/g, "").replace(/^\{\}$/, "") === "";
    covers.set(alone ? last + 1 : markerLine, where);
  }
  return { covers, hidden, issues };
}

/** The line's text with the given spans blanked out. */
function withoutSpans(line, lineStart, spans) {
  let out = line;
  for (const span of spans) {
    const from = Math.max(span.pos - lineStart, 0);
    const to = Math.min(span.end - lineStart, line.length);
    if (from < to) out = `${out.slice(0, from)}${" ".repeat(to - from)}${out.slice(to)}`;
  }
  return out;
}

/** Every name a binding pattern (or a plain name) declares. */
function boundNames(name, out = []) {
  if (ts.isIdentifier(name)) out.push(name.text);
  else if (ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name)) {
    for (const element of name.elements) if (!ts.isOmittedExpression(element)) boundNames(element.name, out);
  }
  return out;
}

/**
 * What a parsed file declares at the top level, imports and re-exports.
 * A binding is { file, spec, name }: `file` is null when the specifier names
 * no file in the repo (a package, or a local path that does not exist), and
 * `name` is the exported name, "default" or "*".
 */
function moduleInfo(root, relPath, sourceFile) {
  const declared = new Map();
  const imports = new Map();
  const localExports = new Map();
  const reexports = new Map();
  const stars = [];
  let defaultExport = null;
  const binding = (spec, name) => ({ file: resolveImport(root, relPath, spec), spec, name });
  for (const statement of sourceFile.statements) {
    if (ts.isImportDeclaration(statement)) {
      const spec = statement.moduleSpecifier.text;
      const clause = statement.importClause;
      if (!clause) continue;
      if (clause.name) imports.set(clause.name.text, binding(spec, "default"));
      const bindings = clause.namedBindings;
      if (bindings && ts.isNamespaceImport(bindings)) imports.set(bindings.name.text, binding(spec, "*"));
      if (bindings && ts.isNamedImports(bindings)) {
        for (const item of bindings.elements) {
          imports.set(item.name.text, binding(spec, (item.propertyName ?? item.name).text));
        }
      }
      continue;
    }
    if (ts.isImportEqualsDeclaration(statement)) {
      const reference = statement.moduleReference;
      if (ts.isExternalModuleReference(reference) && ts.isStringLiteral(reference.expression)) {
        imports.set(statement.name.text, binding(reference.expression.text, "*"));
      } else {
        declared.set(statement.name.text, statement);
      }
      continue;
    }
    if (ts.isExportDeclaration(statement)) {
      const spec = statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)
        ? statement.moduleSpecifier.text
        : null;
      const clause = statement.exportClause;
      if (!clause) {
        if (spec !== null) stars.push(binding(spec, "*"));
      } else if (ts.isNamespaceExport(clause)) {
        if (spec !== null) reexports.set(clause.name.text, binding(spec, "*"));
      } else {
        for (const item of clause.elements) {
          const from = (item.propertyName ?? item.name).text;
          if (spec !== null) reexports.set(item.name.text, binding(spec, from));
          else localExports.set(item.name.text, from);
        }
      }
      continue;
    }
    const modifiers = ts.canHaveModifiers(statement) ? (ts.getModifiers(statement) ?? []) : [];
    if (ts.isExportAssignment(statement) || modifiers.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)) {
      defaultExport = statement;
    }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        for (const name of boundNames(declaration.name)) declared.set(name, statement);
      }
    } else if (statement.name && ts.isIdentifier(statement.name)) {
      // Functions, classes, enums, namespaces, interfaces and type aliases.
      declared.set(statement.name.text, statement);
    }
  }
  return { declared, imports, localExports, reexports, stars, defaultExport };
}

/** A repo file an import names ("@/..." or relative), or null for a package. */
function resolveImport(root, fromFile, specifier) {
  let base;
  if (specifier.startsWith("@/")) base = specifier.slice(2);
  else if (specifier.startsWith(".")) base = path.join(path.dirname(fromFile), specifier);
  else return null;
  for (const candidate of [
    base,
    ...[...SCRIPT_KINDS.keys()].map((ext) => `${base}${ext}`),
    ...[...SCRIPT_KINDS.keys()].map((ext) => path.join(base, `index${ext}`)),
  ]) {
    const full = path.join(root, candidate);
    if (existsSync(full) && statSync(full).isFile()) return path.normalize(candidate);
  }
  return null;
}

/** Every identifier a node mentions. */
function namesIn(node) {
  const names = new Set();
  const visit = (child) => {
    if (ts.isIdentifier(child)) names.add(child.text);
    ts.forEachChild(child, visit);
  };
  visit(node);
  return names;
}

/** The expression registered for `key` in the object literal `registry`, or null. */
function registryEntry(info, registry, key) {
  const statement = info.declared.get(registry);
  const declaration = statement?.declarationList?.declarations.find(
    (entry) => ts.isIdentifier(entry.name) && entry.name.text === registry,
  );
  let init = declaration?.initializer;
  while (init && (ts.isAsExpression(init) || ts.isSatisfiesExpression(init) || ts.isParenthesizedExpression(init))) {
    init = init.expression;
  }
  if (!init || !ts.isObjectLiteralExpression(init)) return null;
  for (const property of init.properties) {
    if (!ts.isPropertyAssignment(property)) continue;
    const name = property.name;
    const keyName = ts.isComputedPropertyName(name) && ts.isIdentifier(name.expression) ? name.expression.text : null;
    if (keyName === key) return property.initializer;
  }
  return null;
}

/** Imports that carry no copy: images, fonts and media. */
const ASSET_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico", ".svg",
  ".woff", ".woff2", ".ttf", ".otf", ".mp4", ".webm", ".mp3",
]);

/**
 * Walk what the MCP surfaces use. From the /mcp.md builder (the registry
 * entry) and from every import and re-export into lib/ of the files scanned
 * whole (components/mcp-2026, app/mcp), follow each name to its declaration, in the
 * same file or through imports, re-exports (`export ... from`, `export *`,
 * `export { a as b }`), destructured consts, enums and the rest, until none is
 * new. It fails closed: a name it cannot follow puts the WHOLE file it was
 * looked up in on the surface, a file it cannot parse (JSON, Markdown, CSS) is
 * scanned whole, and an import of a local path that does not exist is an
 * error. Returns { lines: file -> Set of 0-based lines, whole: Set of files }.
 * `ctx` is { parsed(file), isText(file), wholeFiles, issues }.
 */
function surfaceWalk(ctx) {
  const { parsed, wholeFiles, issues } = ctx;
  const lines = new Map();
  const whole = new Set();
  const seen = new Set();
  const queue = [];

  const addNode = (file, node) => {
    const id = `${file}:${node.pos}:${node.end}`;
    if (seen.has(id)) return;
    seen.add(id);
    queue.push({ file, node });
  };

  // A file the walk cannot see into, or one it must take whole.
  const addWhole = (file, from) => {
    if (wholeFiles.has(file) || whole.has(file)) return;
    const unit = parsed(file);
    if (unit) {
      whole.add(file);
      addNode(file, unit.sourceFile);
      return;
    }
    const ext = path.extname(file);
    if (ASSET_EXTENSIONS.has(ext)) return;
    if (ctx.isText(file)) {
      whole.add(file);
      return;
    }
    issues.push(`${from}: the MCP surface walk cannot read ${file}; scripts/check-mcp-tools.mjs needs to learn this file type`);
  };

  // Follow an imported or re-exported binding. Returns true when it found it.
  const follow = (fromFile, binding, usedAs) => {
    if (binding.file === null) {
      if (binding.spec.startsWith(".") || binding.spec.startsWith("@/")) {
        issues.push(`${fromFile}: ${usedAs} comes from ${binding.spec}, which the MCP surface walk cannot find`);
      }
      return true;
    }
    return resolveExport(binding.file, binding.name, fromFile, new Set());
  };

  // Put the declaration `name` exports from `file` on the surface.
  const resolveExport = (file, name, fromFile, visiting) => {
    const key = `${file}#${name}`;
    if (visiting.has(key)) return false;
    visiting.add(key);
    if (wholeFiles.has(file)) return true;
    const unit = parsed(file);
    if (!unit || name === "*") {
      addWhole(file, fromFile);
      return true;
    }
    const { info } = unit;
    if (name === "default") {
      if (info.defaultExport) addNode(file, info.defaultExport);
      else addWhole(file, fromFile);
      return true;
    }
    const local = info.localExports.get(name) ?? name;
    if (info.declared.has(local)) {
      addNode(file, info.declared.get(local));
      return true;
    }
    if (info.imports.has(local)) return follow(file, info.imports.get(local), local);
    if (info.reexports.has(name)) return follow(file, info.reexports.get(name), name);
    for (const star of info.stars) {
      if (star.file && resolveExport(star.file, name, file, visiting)) return true;
    }
    // Not found: fail closed, the whole file (and what it re-exports) is on the surface.
    addWhole(file, fromFile);
    for (const star of info.stars) if (star.file) addWhole(star.file, file);
    return true;
  };

  // The imports and re-exports of a file that is on the surface whole. From
  // the MCP page's own folders only those into lib/ are followed: the page's
  // Markdown copy and helpers live there, while what it imports from other
  // components/ folders (the site nav, pricing data) is shared with every page.
  const followAllOf = (file, under = "") => {
    const unit = parsed(file);
    if (!unit) return;
    const wanted = (binding) => binding.file === null || binding.file.startsWith(under);
    for (const [name, binding] of unit.info.imports) if (wanted(binding)) follow(file, binding, name);
    for (const [name, binding] of unit.info.reexports) if (wanted(binding)) follow(file, binding, name);
    for (const star of unit.info.stars) {
      if (!wanted(star)) continue;
      if (star.file) addWhole(star.file, file);
      else follow(file, star, star.spec);
    }
  };

  // Seeds: the /mcp.md builder, then the files scanned whole.
  const { path: home, registry, key } = MCP_MARKDOWN_BUILDER;
  const homeUnit = parsed(home);
  if (!homeUnit) {
    issues.push(`MCP surface ${home} not found`);
  } else {
    const entry = registryEntry(homeUnit.info, registry, key);
    if (!entry) {
      issues.push(
        `MCP surface ${home}: ${registry} has no [${key}] entry, so the /mcp.md builder was not found; update MCP_MARKDOWN_BUILDER in scripts/check-mcp-tools.mjs`,
      );
    } else if (
      ts.isIdentifier(entry) &&
      !homeUnit.info.declared.has(entry.text) &&
      !homeUnit.info.imports.has(entry.text)
    ) {
      issues.push(
        `MCP surface ${home}: function ${entry.text}() not found (${registry}[${key}] names it); update MCP_MARKDOWN_BUILDER in scripts/check-mcp-tools.mjs`,
      );
    } else {
      addNode(home, entry);
    }
  }
  for (const file of [...wholeFiles].sort()) followAllOf(file, "lib/");

  while (queue.length > 0) {
    const { file, node } = queue.shift();
    const unit = parsed(file);
    const fileLines = lines.get(file) ?? new Set();
    lines.set(file, fileLines);
    const isFile = ts.isSourceFile(node);
    const first = isFile ? 0 : unit.split.lineOf(node.getStart(unit.sourceFile));
    const last = isFile ? unit.split.lines.length - 1 : unit.split.lineOf(Math.max(node.end - 1, 0));
    for (let line = first; line <= last; line++) fileLines.add(line);
    if (isFile) followAllOf(file);

    for (const name of namesIn(node)) {
      if (unit.info.declared.has(name)) addNode(file, unit.info.declared.get(name));
      else if (unit.info.imports.has(name)) follow(file, unit.info.imports.get(name), name);
    }
  }
  return { lines, whole };
}

/** `everyRule(index)` says whether a line is on an MCP surface. */
function scanFile(relPath, text, { tools, removed, everyRule, split, sourceFile }) {
  const markers = allowMarkers(relPath, text, split, sourceFile);
  const issues = [...markers.issues];
  split.lines.forEach((line, index) => {
    // A marker comment is not copy, so it is not scanned; the rest of its line is.
    const copy = withoutSpans(line, split.starts[index], markers.hidden);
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
export async function checkMcpTools({ sourceDir, root = repoRoot } = {}) {
  const issues = [];
  let dataSource;
  try {
    dataSource = await readFile(path.join(root, MCP_TOOLS_DATA_FILE), "utf8");
  } catch {
    return { issues: [`${MCP_TOOLS_DATA_FILE} is missing`], files: 0, tools: 0, read: 0, write: 0, removed: 0 };
  }

  const data = parseToolsData(dataSource);
  issues.push(...data.errors.map((error) => `${MCP_TOOLS_DATA_FILE}: ${error}`));

  const wholeFiles = new Set();
  for (const target of MCP_SURFACE_TARGETS) {
    let files = [];
    try {
      files = await listTextFiles(root, target);
    } catch {
      issues.push(`MCP surface ${target} not found`);
    }
    if (files.length === 0) issues.push(`MCP surface ${target} has no text files to scan`);
    for (const file of files) wholeFiles.add(file);
  }

  const allFiles = new Set(wholeFiles);
  for (const target of SITE_WIDE_TARGETS) {
    for (const file of await listTextFiles(root, target)) allFiles.add(file);
  }
  allFiles.delete(MCP_TOOLS_DATA_FILE);

  // Files are read and parsed once, on first use (the walk may reach a file
  // outside components/, lib/ and app/).
  const cache = new Map();
  const load = (file) => {
    if (!cache.has(file)) {
      let text = null;
      try {
        const full = path.join(root, file);
        if (statSync(full).isFile()) text = readFileSync(full, "utf8");
      } catch {
        // Reported by the caller that needed it.
      }
      cache.set(file, text === null ? null : { text, split: splitLines(text) });
    }
    return cache.get(file);
  };
  const parsedUnits = new Map();
  const parsed = (file) => {
    if (!parsedUnits.has(file)) {
      const unit = load(file);
      const sourceFile = unit ? parseSource(file, unit.text) : null;
      parsedUnits.set(
        file,
        sourceFile ? { sourceFile, split: unit.split, info: moduleInfo(root, file, sourceFile) } : null,
      );
    }
    return parsedUnits.get(file);
  };
  const isText = (file) => TEXT_EXTENSIONS.has(path.extname(file)) && load(file) !== null;

  const walk = surfaceWalk({ parsed, isText, wholeFiles, issues });
  const surfaceFiles = new Set([...wholeFiles, ...walk.lines.keys(), ...walk.whole]);
  for (const file of surfaceFiles) allFiles.add(file);
  allFiles.delete(MCP_TOOLS_DATA_FILE);

  for (const file of [...allFiles].sort()) {
    const unit = load(file);
    if (!unit) continue;
    const lines = walk.lines.get(file);
    const everyRule =
      wholeFiles.has(file) || walk.whole.has(file) ? () => true : lines ? (index) => lines.has(index) : () => false;
    const sourceFile = unit.text.includes("check-mcp-tools") ? (parsed(file)?.sourceFile ?? null) : null;
    issues.push(
      ...scanFile(file, unit.text, {
        tools: data.tools,
        removed: data.removed,
        everyRule,
        split: unit.split,
        sourceFile,
      }),
    );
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
