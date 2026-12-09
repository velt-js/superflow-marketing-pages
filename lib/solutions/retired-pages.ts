// The use-case and persona URLs retired in favour of /solutions, and where
// each one now lives. Plain data with no imports, because next.config.ts
// reads it (for the HTML redirects) as well as the app (for the Markdown
// copies' redirects in lib/markdown/redirects.ts).
//
// Solutions spec, section 1: each child maps to the closest new page, the off-ICP
// personas go to the homepage, and both index pages fold into the
// /solutions index because every child is gone and the footer columns went
// with them. Search Console was not connected when this shipped, so the
// ranking check used Semrush organic pages instead: none of these URLs
// carries organic traffic, so none is kept.
export const RETIRED_PAGE_REDIRECTS: ReadonlyArray<readonly [string, string]> = [
  ["/use-case", "/solutions"],
  ["/use-case/uat-qa-testing", "/solutions/pre-launch-qa"],
  ["/use-case/client-feedback", "/client-review"],
  ["/use-case/bug-reporting", "/solutions/pre-launch-qa"],
  ["/use-case/conversion-optimization", "/solutions"],
  ["/use-case/ux-ui-optimization", "/solutions"],
  ["/user-persona", "/solutions"],
  ["/user-persona/qa-teams", "/solutions/pre-launch-qa"],
  ["/user-persona/project-managers", "/monitoring"],
  ["/user-persona/founders", "/"],
  ["/user-persona/developers", "/solutions/website-migration-qa"],
  ["/user-persona/product-companies", "/"],
  ["/user-persona/marketing-agencies", "/solutions"],
  ["/user-persona/designers", "/solutions/pre-launch-qa"],
  ["/user-persona/product-managers", "/"],
  ["/user-persona/marketers", "/solutions"],
  // /solutions/site-care overlapped /monitoring; consolidate onto /monitoring.
  ["/solutions/site-care", "/monitoring"],
];

/** Solution slugs retired in code so CMS entries never resurface in nav/sitemap. */
export const RETIRED_SOLUTION_SLUGS: ReadonlySet<string> = new Set(["site-care"]);

