// Markdown copies for /solutions, its pack pages and the white-label offer.
//
// Every value is read from the module the page itself renders: the resolved
// SolutionPage (CMS merged over the seed in lib/solutions/resolve.ts), the
// cost lines built from the /pricing data, the shared FAQ list, and the
// white-label copy module. So the copy cannot say one thing while the page
// says another.

import type { AgentDoc, AgentDocLink } from "../types";
import { SITE_URL } from "@/app/_seo/schema";
import { HOW_IT_RUNS_STEPS } from "@/components/solutions-2026/HowItRunsSection";
import { buildSolutionFaqItems } from "@/components/solutions-2026/solution-faq-data";
import {
  BENEFITS as WHITE_LABEL_BENEFITS,
  CLIENT_LINE as WHITE_LABEL_CLIENT_LINE,
  COST_LINES as WHITE_LABEL_COST_LINES,
  FAQ as WHITE_LABEL_FAQ,
  HERO_SUBHEAD as WHITE_LABEL_SUBHEAD,
  NEVER_SEE as WHITE_LABEL_NEVER_SEE,
  PAGE_DESCRIPTION as WHITE_LABEL_DESCRIPTION,
  PAGE_TITLE as WHITE_LABEL_TITLE,
  RELATED_SLUGS as WHITE_LABEL_RELATED,
  RESELL as WHITE_LABEL_RESELL,
  STEPS as WHITE_LABEL_STEPS,
  WHITE_LABEL_SLUG,
} from "@/components/solutions-2026/white-label-content";
import { buildCostLines } from "@/lib/solutions/cost-lines";
import { resolveSolutionPage, resolveSolutionSummaries } from "@/lib/solutions/resolve";
import { SOLUTIONS_BASE_PATH, solutionPath } from "@/lib/solutions/seed";
import type { SolutionPage, SolutionSummary } from "@/lib/solutions/types";

/** What each kind of pack is, as a key fact. */
const KIND_LABELS: Record<SolutionSummary["kind"], string> = {
  agency: "By the clients you serve",
  job: "By the job you run",
};

/** Strips the " | Superflow" suffix the HTML titles carry. */
function bareTitle(title: string): string {
  return title.replace(/\s*\|\s*Superflow\s*$/i, "").trim();
}

/**
 * Links to other solution pages, labelled from the resolved summaries so a
 * renamed page is renamed here too. Unknown slugs are dropped.
 */
function relatedLinks(slugs: readonly string[], summaries: readonly SolutionSummary[]): AgentDocLink[] {
  return slugs
    .map((slug) => summaries.find((summary) => summary.slug === slug))
    .filter((summary): summary is SolutionSummary => Boolean(summary))
    .map((summary) => ({
      title: summary.navLabel,
      path: solutionPath(summary.slug),
      note: summary.navDescriptor,
    }));
}

/** The "Where to go next" section every solutions copy ends with. */
const NEXT_STEPS = {
  heading: "Where to go next",
  bullets: [
    `All solutions: ${SITE_URL}${SOLUTIONS_BASE_PATH}.md`,
    `Pricing: ${SITE_URL}/pricing.md`,
  ],
};

/**
 * One pack page.
 *
 * @param page - The resolved page.
 * @param summaries - Every solution summary, for the related links.
 * @returns The page as an AgentDoc.
 */
export function solutionToAgentDoc(
  page: SolutionPage,
  summaries: readonly SolutionSummary[],
): AgentDoc {
  return {
    title: bareTitle(page.seo.title),
    summary: page.seo.description,
    path: solutionPath(page.slug),
    kind: "Solution page",
    facts: [
      { label: "For", value: KIND_LABELS[page.kind] ?? page.kind },
      { label: "Agent pack", value: page.pack.name },
      { label: "Agents in the pack", value: String(page.pack.agents.length) },
      { label: "Client accounts required", value: "No. Clients approve from a link." },
    ],
    sections: [
      { heading: "What it does", body: [`**${page.hero.h1}** ${page.hero.sub}`] },
      {
        heading: page.pack.name,
        body: [page.pack.intro],
        table: {
          headers: ["Agent", "What it checks", "Sample finding"],
          rows: page.pack.agents.map((agent) => [agent.name, agent.checks, agent.finding]),
        },
      },
      {
        heading: "Build your own agent",
        bullets: [
          `**You type**: ${page.pack.buildYourOwn.input}`,
          `**Superflow builds**: ${page.pack.buildYourOwn.agentName}`,
          `**It posts**: ${page.pack.buildYourOwn.finding}`,
        ],
      },
      { heading: "What agents check", bullets: [...page.human.agentsCheck] },
      { heading: "What you decide", bullets: [...page.human.youDecide] },
      ...(page.resell
        ? [{ heading: page.resell.heading.replace(/\.$/, ""), bullets: [...page.resell.lines] }]
        : []),
      {
        heading: "How it runs",
        steps: HOW_IT_RUNS_STEPS.map((step) => `**${step.title}.** ${step.description}`),
      },
      { heading: "Client sign-off", body: [page.hero.clientLine] },
      { heading: "What it costs", bullets: buildCostLines(page.cost) },
      NEXT_STEPS,
    ],
    faq: buildSolutionFaqItems(page.faq),
    related: relatedLinks(page.related, summaries),
  };
}

/**
 * The white-label offer page, read from its own copy module.
 *
 * @param summaries - Every solution summary, for the related links.
 * @returns The page as an AgentDoc.
 */
export function whiteLabelToAgentDoc(summaries: readonly SolutionSummary[]): AgentDoc {
  return {
    title: bareTitle(WHITE_LABEL_TITLE),
    summary: WHITE_LABEL_DESCRIPTION,
    path: solutionPath(WHITE_LABEL_SLUG),
    kind: "Solution page",
    facts: [
      { label: "For", value: KIND_LABELS.agency },
      { label: "Branded", value: WHITE_LABEL_BENEFITS.map((benefit) => benefit.title).join(", ") },
    ],
    sections: [
      { heading: "What it does", body: [WHITE_LABEL_SUBHEAD] },
      {
        heading: "Set it up",
        steps: WHITE_LABEL_STEPS.map((step) => `**${step.title}.** ${step.description}`),
      },
      {
        heading: "What you get",
        bullets: WHITE_LABEL_BENEFITS.map((benefit) => `**${benefit.title}**: ${benefit.line}`),
      },
      { heading: "What clients never see", bullets: [...WHITE_LABEL_NEVER_SEE] },
      {
        heading: WHITE_LABEL_RESELL.heading.replace(/\.$/, ""),
        bullets: [...WHITE_LABEL_RESELL.lines],
      },
      { heading: "Client sign-off", body: [WHITE_LABEL_CLIENT_LINE] },
      { heading: "What it costs", bullets: [...WHITE_LABEL_COST_LINES] },
      NEXT_STEPS,
    ],
    faq: buildSolutionFaqItems(WHITE_LABEL_FAQ),
    related: relatedLinks(WHITE_LABEL_RELATED, summaries),
  };
}

/**
 * The /solutions index: one line per page, grouped the way the page groups
 * them.
 *
 * @param summaries - Every solution summary, already sorted for display.
 * @returns The index as an AgentDoc.
 */
export function solutionsHubToAgentDoc(summaries: readonly SolutionSummary[]): AgentDoc {
  const line = (summary: SolutionSummary) => {
    const pack = summary.packName ? ` (${summary.packName})` : "";
    return `[${summary.navLabel}](${SITE_URL}${solutionPath(summary.slug)}.md)${pack}: ${summary.navDescriptor}`;
  };
  const agency = summaries.filter((summary) => summary.kind === "agency");
  const job = summaries.filter((summary) => summary.kind === "job");
  return {
    title: "Solutions",
    summary:
      "Packs of QA agents built for the clients you serve and the jobs you run. Each pack checks every page on desktop and phone and posts findings as comments. Your client approves from a link.",
    path: SOLUTIONS_BASE_PATH,
    kind: "Solutions index",
    facts: [{ label: "Pages", value: String(summaries.length) }],
    sections: [
      ...(agency.length ? [{ heading: KIND_LABELS.agency, bullets: agency.map(line) }] : []),
      ...(job.length ? [{ heading: KIND_LABELS.job, bullets: job.map(line) }] : []),
      { heading: "Where to go next", bullets: [`Pricing: ${SITE_URL}/pricing.md`] },
    ],
  };
}

/**
 * Resolves /solutions and /solutions/<slug> to their copy.
 *
 * @param path - A normalised site path.
 * @returns The copy, or null when the path is not a live solution page.
 */
export async function resolveSolutionDoc(path: string): Promise<AgentDoc | null> {
  try {
    if (path !== SOLUTIONS_BASE_PATH && !path.startsWith(`${SOLUTIONS_BASE_PATH}/`)) {
      return null;
    }
    const summaries = await resolveSolutionSummaries();
    if (path === SOLUTIONS_BASE_PATH) return solutionsHubToAgentDoc(summaries);

    const rest = path.slice(SOLUTIONS_BASE_PATH.length + 1);
    if (!rest || rest.includes("/")) return null;
    if (rest === WHITE_LABEL_SLUG) return whiteLabelToAgentDoc(summaries);

    const page = await resolveSolutionPage(rest);
    return page ? solutionToAgentDoc(page, summaries) : null;
  } catch {
    return null;
  }
}
