<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Superflow marketing site

This repo migrates the Superflow Framer site to a Next.js + Sanity stack.
Mirror the patterns established in `velt-marketing-pages`:

- Homepage sections live in `components/home/` (hand-authored, prop-driven).
- Category templates (integrations / use-cases / libraries / comparisons / features) live in
  `components/<category>/` and render Sanity-backed documents via
  `app/<category>/[slug]/page.tsx`.
- `/public/pages-html/<category>/` holds the raw Framer HTML export as a
  fallback during migration - once a Sanity doc + route is wired up,
  delete the matching HTML directory.
- Use `scripts/transform-framer-jsx.mjs` to convert Framer HTML -> JSX.
- All Sanity env config flows through `sanity/env.ts`.
- `npm run lint` must pass. `eslint.config.mjs` documents the two rules that
  are not plain defaults: `react-hooks/error-boundaries` is off because it
  contradicts this repo's `try { return <JSX/> } catch { return null }`
  convention, and `react-hooks/set-state-in-effect` is a warning because its
  28 hits are a real backlog rather than a style choice.

## Site quality gate (3-layer architecture, required locally and in CI)

Marketing page quality is enforced across three distinct layers so automated
pass/fail checks are never confused with qualitative rubric scores:

- **Layer 1 (Deterministic CI invariants):** `npm run check:copy` (text/code copy files only) and `npm run score:site` (`scripts/score-site-quality.mjs`) report fail-closed binary `X / Y checks PASS` across `Design & A11y`, `CRO & Trust Accuracy`, and `Copy Hygiene` (never fake `100%` rubric scores).
- **Layer 2 (Browser quality & CDP performance telemetry):** `npm run test:quality` runs `tests/quality/site-quality.spec.ts` (top-level landmarks, Hero dropdown non-overlap geometry, whole-page unbuilt connector checks, `#anchor` integrity, computed WCAG 2.1 AA contrast, sticky `Modern 1` stepper, `375px`/`390px` mobile checks, auto-settle) and `tests/quality/site-performance.spec.ts` (CDP load, idle, scroll, and memory budgets).
- **Layer 3 (Qualitative bottom-up rubric review):** `.claude/skills/superflow-site-scorecard` orchestrates `impeccable-design-audit` (`/40`, pass bar `>= 30`), `marketingskills-cro` (`/10`, pass bar `>= 7.5`), `stop-slop-humanizer` (`/50`, pass bar `>= 35`), and Buyer Story clarity, scored bottom-up from `0` with concrete observed evidence per point and an adversarial weaknesses check.

Enforcement runs automatically at three points:

1. **Local pre-commit (`.githooks/pre-commit`):** installed via `npm install` (`package.json` `"prepare"` sets `git config core.hooksPath .githooks`). Runs Layer 1 (`npm run check:copy`, `npm run score:site`) and ESLint on staged files before any commit lands.
2. **Build gate (`package.json` `"prebuild"`):** `npm run build` runs Layer 1 (`scripts/check-copy-rules.mjs` and `scripts/score-site-quality.mjs`) before compiling.
3. **CI/CD (`.github/workflows/site-quality-gate.yml`):** runs on every PR and push to `main`, publishes the Layer 1 Markdown invariant report to the GitHub Actions job summary, runs ESLint, builds Next.js, and runs Layer 2 Playwright quality and CDP performance tests (`tests/quality`).

## Machine-readable surface

Every page publishes a Markdown copy for agents at its own path plus `.md`
(the homepage at `/index.md`), and the same document is returned from the
HTML page's own URL when the request sends `Accept: text/markdown`.

- `proxy.ts` (Next 16's renamed `middleware.ts`) routes both forms to
  `app/api/md/[[...path]]`. It deliberately skips `/tools/*` and `/docs/*`,
  which publish their own copies - see the comments in that file before
  widening its matcher.
- `lib/markdown/` builds the documents: one builder per Sanity document type
  in `pages/sanity-pages.ts`, the agency directory in `pages/directory-pages.ts`,
  hand-authored copy for the non-CMS routes in `pages/static-pages.ts`, and
  `render.ts` turning all of them into Markdown. A copy is a rewrite for a
  machine, not a transcription of the page.
- The free tools are the exception: their copies are hand-authored in
  `lib/tools/content/`, read by both the page and its `.md`. A new tool needs a
  module there and an entry in that directory's `index.ts`, or it ships with no
  Markdown copy.
- Numbers that also appear on a page (prices, credit costs) are read from the
  same data module the page renders, so the two cannot drift.
- `/mcp` and `/mcp.md` describe the Superflow MCP server, whose code is in
  another repo. `components/mcp-2026/tools-data.ts` is the copy of the tools it
  registers and the ones it removed: name only tools listed there, and derive
  every tool count from it. `scripts/check-mcp-tools.mjs` (`npm run check:mcp`,
  also one of the `npm run score:site` invariants) fails otherwise. It holds
  the MCP surfaces to every rule: all of `components/mcp-2026/` and
  `app/mcp/`, the /mcp.md builder, which is whatever `STATIC_AGENT_DOCS`
  registers for `MCP_PAGE_PATH` in `lib/markdown/pages/static-pages.ts`
  (`mcpDoc()` today), and every declaration those reach: whatever the
  builder uses, and whatever the two folders import or re-export from `lib/`,
  followed through imports, re-exports, enums, destructured consts and JSON
  files. A name it cannot follow puts its whole file on the surface, and an
  import of a missing local file fails. The other builders are not checked by
  the count and name rules. Across `components/`, `lib/` and `app/` it only refuses removed tool
  names and the `mcp/try` sandbox endpoint. To allow one line on purpose, put
  `check-mcp-tools: allow <reason>` in a real comment on that line, or in a
  comment alone on the line above it (`//`, `{/* */}`, `/* */` in CSS, or
  `<!-- -->` in Markdown). Marker text in a string, template literal or JSX text is an
  error, and so is a reason under 12 characters and 3 words or a marker that
  allows nothing. Its self-test,
  `scripts/check-mcp-tools.test.mjs` (`npm run test:check-mcp`), also runs as
  the `mcp-claims-check-self-test` invariant of `npm run score:site`, so the
  pre-commit hook, `prebuild` and the site quality gate in CI run it too
  (a few seconds).
- Discovery lives in `app/.well-known/` (agent card, MCP server card, RFC 9727
  api-catalog), the `Link` headers in `next.config.ts`, and `app/robots.txt`.
- `tests/seo/agent-surface.spec.ts` covers all of it. Run it after touching
  any of the above: most of these failures are invisible in a browser.

## WebMCP

The site registers callable tools on the browser's WebMCP API
(`document.modelContext`), so an agent driving the browser a person is looking
at can use the page instead of scraping it. `components/webmcp/WebMcpProvider`
is mounted once in `app/layout.tsx` and derives the tool list from the path, so
every route is covered and no page wires anything up.

- Three site tools everywhere - read this page, read any page, list the pages -
  all answered from the `.md` copies above rather than the DOM.
- The free tools are built from `lib/tools/api-catalog.ts`, the same entries
  `/api/mcp` serves, so a tool cannot exist on one surface and not the other or
  drift in what it claims to take. A tool page registers its own tool; `/tools`
  and `/tools/mcp` register the whole live suite; nothing else registers extra.

WebMCP is an origin trial through Chrome 156 and the API has moved twice
(`window.agent` -> `navigator.modelContext` -> `document.modelContext`), so
`lib/webmcp/types.ts` feature-detects both surfaces and everything no-ops when
neither is present. Serving the trial token is opt-in per origin: register at
developer.chrome.com/origintrials and set `WEBMCP_ORIGIN_TRIAL_TOKEN` in the
build environment, which `next.config.ts` turns into an `Origin-Trial` header
on HTML pages only. Unset is a supported state - the tools stay reachable over
`/api/mcp` regardless.

`tests/webmcp/` stubs the API before page scripts run and asserts what gets
registered, that navigation unregisters it, and that the handlers really
return the page copy and call the real endpoints. Run it after touching the
registry, the `.md` surface, or the provider.

## Indexing rules worth not relearning

- `/_next/static/*` is served with `X-Robots-Tag: noindex` from
  `next.config.ts`, because Search Console collects one entry per file per
  deploy (Vercel's `?dpl=` cache-buster mints a fresh set each release). Do NOT
  reach for a robots.txt `Disallow: /_next` instead: Googlebot renders a page
  by fetching its JS and CSS, so blocking them costs the rendered DOM and far
  more than the report noise. The rule stops at `/_next/static` on purpose -
  `/_next/image` serves content images that are supposed to be indexable.
- Both `Product` nodes on `/pricing` carry `image`. It is required, and an
  item without it is dropped from rich results entirely rather than degraded.

`tests/seo/agent-surface.spec.ts` covers both, including the negative cases
(the optimizer must not be noindexed, pages must not pick the header up).

## Publishing from Sanity

CMS-backed pages are `export const revalidate = 60` and their Markdown copies
`revalidate = 3600`, so a publish is invisible for up to a minute (an hour for
the copy), and the first request after that window still serves the stale copy
while Next regenerates behind it - the edit only appears on the request after.
Checking a CMS change once, immediately, therefore reads as "nothing happened"
even when the write succeeded.

`app/api/revalidate/route.ts` is the fix: a signed Sanity webhook clears the
entries for the document's own path, its hubs, both Markdown copies, and the
sitemap/llms files the moment it is published. It needs two manual settings,
done together - `SANITY_REVALIDATE_SECRET` in the deployment environment, and a
webhook in manage.sanity.io carrying the same secret. The route comment has the
exact values. Until both exist the route answers 500 and the time-based windows
remain the only path, which is also the backstop if the webhook ever fails.

When you change CMS content yourself and want to confirm it, either fire the
webhook or request the page twice - a single `curl` reads the stale copy.
