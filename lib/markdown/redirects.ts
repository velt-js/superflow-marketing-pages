// Markdown copies whose page has been retired.
//
// Every page publishes a copy at its own path plus `.md` (see AGENTS.md), so
// retiring a page retires two URLs, not one - and the HTML half is the only
// one `redirects` in next.config.ts can reach, because proxy.ts rewrites the
// `.md` form into the API route before those redirects run.
//
// Left unhandled, an agent holding a `.md` URL gets a 404 where its HTML
// twin gets a 308. This is the small table that keeps the two halves in
// step.

import { DIRECTORY_BASE_PATH, DIRECTORY_CATEGORIES } from "@/lib/directory/constants";
import { RETIRED_PAGE_REDIRECTS } from "@/lib/solutions/retired-pages";
import { NEW_HOME_DRAFT_PATH } from "@/components/home-new-2026/content";
import { MONITORING_HOME_DRAFT_PATH } from "@/components/monitoring-home-2026/content";
import { HOME_PATH, STACK_HOME_V2_DRAFT_PATH } from "@/components/new-home-stack-4-dec-v2/content";

/** Retired use-case and persona paths, to the page that replaced each. */
const RETIRED_PAGES = new Map<string, string>(RETIRED_PAGE_REDIRECTS);

/**
 * Resolves the page a retired Markdown copy should redirect to.
 *
 * Two sets of entries. The directory's four category routes are a filter on
 * one list now rather than four pages (see app/directory/README.md), and
 * their copies fold into the list's own, which covers all four categories in
 * one document. The use-case and persona pages retired in favour of
 * /solutions follow the same table next.config.ts redirects their HTML with.
 *
 * @param path - The requested path, without the `.md` suffix.
 * @returns The path to redirect to, or null when nothing is retired here.
 */
export function resolveMarkdownRedirect(path: string): string | null {
  try {
    const retiredCategory = DIRECTORY_CATEGORIES.some(
      (category) => path === `${DIRECTORY_BASE_PATH}/${category.slug}`,
    );
    if (retiredCategory) return DIRECTORY_BASE_PATH;
    // Homepage drafts redirect to /; its copy is /index.md.
    if (path === NEW_HOME_DRAFT_PATH || path === MONITORING_HOME_DRAFT_PATH || path === STACK_HOME_V2_DRAFT_PATH) {
      return HOME_PATH;
    }
    return RETIRED_PAGES.get(path) ?? null;
  } catch {
    return null;
  }
}
