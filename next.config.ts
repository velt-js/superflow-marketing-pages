import path from "node:path";
import type { NextConfig } from "next";

// The directory's category registry. Imported rather than hand-listed so a
// category added or renamed there cannot leave a retired route 404ing.
import {
  DIRECTORY_BASE_PATH,
  DIRECTORY_CATEGORIES,
  DIRECTORY_CATEGORY_PARAM,
} from "./lib/directory/constants";
// Use-case and persona URLs retired in favour of /solutions. Shared with the
// Markdown redirects (lib/markdown/redirects.ts) so both halves of a retired
// page move together.
import { RETIRED_PAGE_REDIRECTS } from "./lib/solutions/retired-pages";

// Superflow subdomains served by reverse-proxying a velt.dev provider page,
// so the Superflow hostname stays in the address bar. See `rewrites` below.
const PROXIED_HOSTS = {
  "status.usesuperflow.ai": "https://status.velt.dev",
  "trust.usesuperflow.ai": "https://trust.velt.dev",
};

// Mintlify origin backing usesuperflow.ai/docs. The docs used to be a
// standalone site on docs.usesuperflow.com; they are now reverse-proxied
// under /docs so the marketing domain owns the whole surface, matching the
// velt.dev/docs setup.
//
// This must be Mintlify's per-project subdomain, NOT the retired
// docs.usesuperflow.com custom domain: that host now 301s back here (see
// `redirects`), so proxying to it would bounce the request straight into a
// redirect loop. velt.dev hit exactly this and had to switch its rewrite
// target to velt.mintlify.dev.
//
// Inert until the Mintlify dashboard serves the project under the /docs
// subpath — see the deploy notes in the commit body.
const MINTLIFY_ORIGIN = "https://superflow.mintlify.dev";

// Retired docs hosts that now fold onto usesuperflow.ai/docs. Kept as 301s
// so the ~96 indexed docs URLs pass their ranking to the new paths.
const RETIRED_DOCS_HOSTS = ["docs.usesuperflow.com", "docs.usesuperflow.ai"];

type Redirect = Awaited<
  ReturnType<NonNullable<NextConfig["redirects"]>>
>[number];

// Next.js applies `redirects` before `rewrites`, so the marketing-site path
// redirects have to opt out of the proxied hosts — otherwise a request like
// trust.usesuperflow.ai/trust would be redirected to /security instead of
// reaching the upstream page. `missing` passes only when none of its
// conditions match, so this reads as "apply unless the host is proxied".
const notProxiedHost = Object.keys(PROXIED_HOSTS).map(
  (value) => ({ type: "host", value }) as const,
);

const nextConfig: NextConfig = {
  reactStrictMode: false,
  // Inlines the Amplitude key into client bundles at build time. Without the
  // NEXT_PUBLIC_ prefix Next would leave it undefined in the browser, where
  // lib/analytics/amplitude-client.ts reads it. The key still ships in the
  // public JS, which is how Amplitude browser keys are meant to work.
  env: {
    NEXT_AMPLITUDE_API_KEY: process.env.NEXT_AMPLITUDE_API_KEY ?? "",
  },
  // Pin Turbopack to this project so it doesn't walk up to ~/ and scan
  // the entire home directory (which was causing dev-server lag).
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
      // Agency logos in the /directory pages are hotlinked from the source
      // profile that each record links back to. Without this entry
      // next/image rejects the host with a 400 and every logo renders blank.
      // Kept at /awards/** rather than /awards/avatar/**: most profiles
      // serve an avatar, but a minority fall back to a submission still,
      // and both live under this prefix.
      {
        protocol: "https",
        hostname: "assets.awwwards.com",
        pathname: "/awards/**",
      },
      // Same arrangement for the SEO half of the directory, whose logos are
      // hotlinked from Semrush Agency Partners profiles. Scoped to the
      // agency-directory upload prefix - that is the only path any record's
      // `logoUrl` uses, and narrowing it keeps this from becoming a blanket
      // allowlist for everything Semrush serves off that CDN.
      {
        protocol: "https",
        hostname: "static.semrush.com",
        pathname: "/agency-directory/**",
      },
      // Same arrangement again for the branding category, whose records come
      // from three source directories rather than one - so two CDNs, not
      // one. D&AD is the third source and needs no entry: its company pages
      // publish no logo, so those 23 records carry a null `logoUrl` and
      // render the initials fallback instead of hotlinking anything.
      {
        protocol: "https",
        hostname: "img.shgstatic.com",
        pathname: "/clutch-static-prod/**",
      },
      {
        protocol: "https",
        hostname: "media.designrush.com",
        pathname: "/agencies/**",
      },
      // Motion design studio logos, hotlinked from Motion Design Awards
      // profile avatars. The host is their storage proxy rather than the
      // site domain (`runtimeConfig.storageProxy` in the page payload), and
      // every avatar sits under /p/<profileId>/renditions/, so the pattern
      // is scoped to that prefix.
      //
      // A missing entry here is the failure mode that shipped blank logos
      // across the whole SEO category: next/image answers an un-allowlisted
      // host with a 400 that surfaces only in the browser console, so the
      // build stays green and nothing fails until someone looks at the page.
      {
        protocol: "https",
        hostname: "storage-01-mda.keyfram.es",
        pathname: "/p/**",
      },
    ],
  },
  // Machine-discovery headers.
  //
  // An agent that fetches a page and only reads its headers (a crawler, a
  // link-preview service, anything that HEADs before it GETs) has no other way
  // to learn that this site publishes an llms.txt, an MCP server, and a
  // Markdown copy of every page. These advertise all of it in one hop, the
  // same way the Mintlify-hosted docs at /docs already do.
  //
  // `/api` and the reverse-proxied paths are excluded: the Markdown route sets
  // its own `Link` (carrying the canonical of the page it copies) and a
  // config-level header of the same name would replace it.
  async headers() {
    const discovery = [
      {
        key: "Link",
        value: [
          '</llms.txt>; rel="llms-txt"',
          '</llms-full.txt>; rel="llms-full-txt"',
          '</.well-known/agent-card.json>; rel="agent-card"',
          '</.well-known/mcp/server-card.json>; rel="mcp-server-card"',
          '</.well-known/api-catalog>; rel="api-catalog"',
        ].join(", "),
      },
      { key: "X-Llms-Txt", value: "/llms.txt" },
    ];

    // WebMCP (document.modelContext) is an origin trial through Chrome 156,
    // and a trial is opt-in PER ORIGIN: without a token served on the document
    // response, the API is simply absent and components/webmcp/WebMcpProvider
    // no-ops. Register the origin at https://developer.chrome.com/origintrials
    // and set WEBMCP_ORIGIN_TRIAL_TOKEN in the deployment environment.
    //
    // Unset is a supported state, not a broken one - the tools stay reachable
    // over /api/mcp either way - so this adds nothing rather than an empty
    // header, which Chrome would log as a malformed trial token.
    const originTrial = process.env.WEBMCP_ORIGIN_TRIAL_TOKEN
      ? [{ key: "Origin-Trial", value: process.env.WEBMCP_ORIGIN_TRIAL_TOKEN }]
      : [];

    // Build output should be CRAWLABLE but not INDEXABLE.
    //
    // Search Console had 299 /_next/static/*.js and *.css URLs in its index
    // reports, one per file per deploy - Vercel appends ?dpl=<deployment> for
    // cache busting, so every release mints a fresh set. They are not pages
    // and nobody should land on one from a search result.
    //
    // The fix is NOT a robots.txt disallow. Googlebot renders a page by
    // fetching its JavaScript and CSS, so blocking /_next/ would stop it
    // seeing the rendered DOM and cost far more than the report noise. A
    // `noindex` header keeps the fetch and drops only the indexing.
    //
    // Scoped to /_next/static on purpose: that is chunks (JS/CSS) and media
    // (fonts, the favicon). It deliberately does NOT cover /_next/image, the
    // optimizer that serves this site's content images - those are supposed
    // to be indexable, and noindexing them would pull the site's own
    // photography out of Google Images.
    const buildOutputNoIndex = [{ key: "X-Robots-Tag", value: "noindex" }];

    return [
      {
        source: "/_next/static/:path*",
        headers: buildOutputNoIndex,
      },
      {
        // The docs are reverse-proxied to Mintlify, which serves its own
        // Next build under this prefix. Its chunks showed up in the same
        // report, and the rewrite happens after headers, so this reaches them.
        source: "/docs/_next/static/:path*",
        headers: buildOutputNoIndex,
      },
      {
        // `.md` paths are excluded: every Markdown route emits its own `Link`
        // carrying `rel="canonical"` back to the HTML page it copies, and a
        // config-level header of the same name REPLACES it rather than adding
        // to it. Dropping the canonical would leave an agent that crawls both
        // treating the copy and the page as competing documents.
        source:
          "/((?!api/|_next/|_mintlify/|mintlify-assets/|docs).*(?<!\\.md))",
        headers: [...discovery, ...originTrial],
      },
    ];
  },
  async redirects() {
    const hostRedirects: Redirect[] = [
      // Docs migration: docs.usesuperflow.{com,ai} → usesuperflow.ai/docs.
      // First so it wins before the bare-domain rules below — those match
      // `usesuperflow.com` exactly and so never see the docs subdomain, but
      // the docs paths gain a /docs prefix that the generic rules would
      // drop, and ordering keeps that intent explicit.
      //
      // Inert until DNS for the docs host is repointed off Mintlify and onto
      // this Vercel project. See the deploy notes in the commit body.
      ...RETIRED_DOCS_HOSTS.map(
        (value): Redirect => ({
          source: "/:path*",
          has: [{ type: "host", value }],
          destination: "https://usesuperflow.ai/docs/:path*",
          statusCode: 301,
        }),
      ),
      // Domain migration: usesuperflow.com → usesuperflow.ai. Host-based
      // 301 redirects that preserve the full path and query string 1:1
      // (explicit statusCode instead of `permanent`, which would emit
      // 308 — the platform-level redirect in the Vercel console is 301,
      // and these code-level backstops match it). The www hosts collapse
      // to the apex, matching the non-www canonical used site-wide.
      // Subdomains (app., docs., drive., demo.) are separate deployments
      // and are not touched. These run before the path redirects below,
      // so legacy paths on the old host hop to the new host first, then
      // to their new path.
      {
        source: "/:path*",
        has: [{ type: "host", value: "usesuperflow.com" }],
        destination: "https://usesuperflow.ai/:path*",
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.usesuperflow.com" }],
        destination: "https://usesuperflow.ai/:path*",
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.usesuperflow.ai" }],
        destination: "https://usesuperflow.ai/:path*",
        statusCode: 301,
      },
    ];

    // Path-only redirects for the marketing site. Every one of these is
    // scoped away from PROXIED_HOSTS below.
    const pathRedirects: Redirect[] = [
      {
        source: "/integrations/api",
        destination: "/docs/rest-apis/projects/create-project",
        permanent: true,
      },
      {
        source: "/trust",
        destination: "/security",
        permanent: true,
      },
      // The conference page lives in the app. Temporary so the marketing
      // site can take the path back without browsers holding a cached 308.
      {
        source: "/conf",
        destination: "https://app.usesuperflow.com/conf",
        permanent: false,
      },
      // The MD5 endpoint moved from beside its page to where the other tool
      // endpoints live. `permanent` emits a 308, which — unlike a 301/302 —
      // preserves the method and the body, so a script that POSTs to the old
      // path still gets its hash rather than a GET-shaped usage error.
      {
        source: "/tools/md5",
        destination: "/api/tools/md5",
        permanent: true,
      },
      // Launch redirects: short/legacy URLs → the live feature-page root slugs.
      {
        source: "/board",
        destination: "/kanban-board",
        permanent: true,
      },
      {
        source: "/brand-memory",
        destination: "/memory",
        permanent: true,
      },
      {
        source: "/workflows",
        destination: "/review-workflows",
        permanent: true,
      },
      {
        source: "/approval-workflows",
        destination: "/review-workflows",
        permanent: true,
      },
      {
        source: "/review-agents",
        destination: "/ai-review-agents",
        permanent: true,
      },
      // Retired preview routes → their promoted production destinations.
      {
        source: "/home-preview",
        destination: "/",
        permanent: true,
      },
      // No standalone features index — send it to the homepage.
      {
        source: "/features",
        destination: "/",
        permanent: true,
      },
      // Retired landing page → the homepage.
      {
        source: "/website-review",
        destination: "/",
        permanent: true,
      },
      {
        source: "/preview/features/:slug",
        destination: "/:slug",
        permanent: true,
      },
      // Integrations promoted from /preview/integrations to the live hub.
      {
        source: "/preview/integrations",
        destination: "/integrations",
        permanent: true,
      },
      {
        source: "/preview/integrations/:slug",
        destination: "/integrations/:slug",
        permanent: true,
      },
      // Comparisons + alternatives promoted from their preview routes to
      // the live hubs (2026 templates now serve at the root paths).
      {
        source: "/preview/comparison",
        destination: "/comparisons",
        permanent: true,
      },
      {
        source: "/preview/comparison/:slug",
        destination: "/comparisons/:slug",
        permanent: true,
      },
      {
        source: "/preview/alternative",
        destination: "/alternative",
        permanent: true,
      },
      {
        source: "/preview/alternative/:slug",
        destination: "/alternative/:slug",
        permanent: true,
      },
      // Retired directory category pages. Categories are a filter on the
      // one /directory list now, not four destinations (see
      // app/directory/page.tsx), so each old route folds onto that list
      // pre-filtered to itself. `permanent` (308) rather than a 302: these
      // four URLs are indexed and linked, and the point of the redirect is
      // to hand their standing to the page that replaced them.
      ...DIRECTORY_CATEGORIES.map(
        (category): Redirect => ({
          source: `${DIRECTORY_BASE_PATH}/${category.slug}`,
          destination: `${DIRECTORY_BASE_PATH}?${DIRECTORY_CATEGORY_PARAM}=${category.slug}`,
          permanent: true,
        }),
      ),
      // The homepage was drafted at /new-home-2026 and now lives at /.
      // Permanent: the draft was noindex, so this only catches shared links.
      { source: "/new-home-2026", destination: "/", permanent: true },
      // The monitoring homepage was drafted at /monitoring-home-page and
      // replaced / on Dec 1, 2026. Temporary (307) for now: if the old
      // homepage (kept at /home-backup-1-dec) comes back, browsers have not
      // cached this draft URL as gone for good.
      { source: "/monitoring-home-page", destination: "/", permanent: false },
      // The design-canvas homepage was drafted at /new-home-stack-4-dec-v2 and
      // replaced / on Dec 8, 2026. Temporary (307) for the same reason: the
      // homepage it replaced is kept at /home-backup-8-dec.
      { source: "/new-home-stack-4-dec-v2", destination: "/", permanent: false },
      // Retired use-case and persona URLs (see RETIRED_PAGE_REDIRECTS).
      // Explicit statusCode 301 rather than `permanent` (308), matching the
      // spec and the host rules above. The app/use-case and app/user-persona
      // route code stays in place; redirects run before routes.
      ...RETIRED_PAGE_REDIRECTS.map(
        ([source, destination]): Redirect => ({
          source,
          destination,
          statusCode: 301,
        }),
      ),
    ];

    return [
      ...hostRedirects,
      ...pathRedirects.map((redirect) => ({
        ...redirect,
        missing: notProxiedHost,
      })),
    ];
  },
  async rewrites() {
    return {
      // Host-based reverse proxies. These keep the Superflow hostname in the
      // address bar while the response is served by the upstream provider —
      // the browser never sees a redirect, so the URL stays superflow.
      //
      // Both upstreams are single-custom-domain products (Atlassian
      // Statuspage allows one custom domain per status page; Vanta allows one
      // per Trust Center), and both are already claimed by the velt.dev
      // hostnames. Proxying is the only way to serve them under a second
      // hostname without giving up the velt.dev ones.
      //
      // These are inert until DNS for the two subdomains is repointed from
      // the provider CNAMEs to Vercel and the domains are added to this
      // project. See the deploy notes in the PR/commit body.
      //
      // Note: the upstream HTML is Velt-branded and its canonical, RSS and
      // Atom links still point at velt.dev. That is deliberate — it keeps
      // Google from indexing the proxied copy as duplicate content.
      beforeFiles: [
        ...Object.entries(PROXIED_HOSTS).map(([host, upstream]) => ({
          source: "/:path*",
          has: [{ type: "host" as const, value: host }],
          destination: `${upstream}/:path*`,
        })),
        // Docs, reverse-proxied from Mintlify so they serve as first-party
        // usesuperflow.ai/docs pages rather than a separate subdomain.
        //
        // These sit in `beforeFiles` for two reasons: they must outrank the
        // `fallback` rewrite below (which would otherwise try to serve
        // /docs/* out of public/pages-html and 404), and they must stay
        // *after* the PROXIED_HOSTS entries above so a request for
        // status.usesuperflow.ai/docs still reaches Statuspage.
        //
        // The last three rules are Mintlify's own asset and API surface.
        // They live at the domain root rather than under /docs, so proxying
        // only /docs/* would leave the docs shell without its JS, CSS and
        // search endpoint.
        { source: "/docs", destination: `${MINTLIFY_ORIGIN}/docs` },
        { source: "/docs/:path*", destination: `${MINTLIFY_ORIGIN}/docs/:path*` },
        {
          source: "/_mintlify/:path*",
          destination: `${MINTLIFY_ORIGIN}/_mintlify/:path*`,
        },
        {
          source: "/mintlify-assets/:path*",
          destination: `${MINTLIFY_ORIGIN}/mintlify-assets/:path*`,
        },
        { source: "/api/request", destination: `${MINTLIFY_ORIGIN}/_mintlify/api/request` },
      ],
      fallback: [
        {
          source: "/:path*",
          destination: "/pages-html/:path*/index.html",
        },
      ],
    };
  },
};

export default nextConfig;
