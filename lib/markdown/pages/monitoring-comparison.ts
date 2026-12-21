// Markdown copy of a monitoring comparison page (/comparisons/superflow-vs-<tool>.md).
// Built from the same content object and the same Superflow facts as the HTML
// page, so the two never differ. A cell keeps its mark, its note and its
// source numbers; the numbers point at the Sources section.

import {
  MONITORING_COMPARISON_BASE_PATH,
  monitoringComparisonLabel,
  monitoringComparisonPath,
} from "@/components/monitoring-comparison-2026/catalog";
import { getPublishedMonitoringComparisonPage } from "@/components/monitoring-comparison-2026/content";
import {
  COVERAGE_ROWS,
  competitorCell,
  knownSources,
  listSources,
  superflowCell,
  tallyRows,
  type Tally,
} from "@/components/monitoring-comparison-2026/normalize";
import {
  CADENCE_SLOTS,
  COVERAGE_GROUPS,
  REPORT_ROWS,
  SCOPE_GROUPS,
  STATE_LABELS,
  STATE_ORDER,
  type RowDef,
} from "@/components/monitoring-comparison-2026/rows";
import { monitoringComparisonMetaDescription } from "@/components/monitoring-comparison-2026/seo";
import {
  SUPERFLOW_CADENCE,
  SUPERFLOW_NAME,
  superflowStartingPrice,
} from "@/components/monitoring-comparison-2026/superflow-facts";
import type {
  Cadence,
  Cell,
  MonitoringComparisonPage,
  RowId,
  SlotId,
} from "@/components/monitoring-comparison-2026/types";
import { MONITORING_PATH } from "@/components/monitoring-2026/content";

import type { AgentDoc, AgentDocSection } from "../types";

const SETUP_ROWS: RowDef[] = [
  { id: "setup_how", label: "How you set it up", descriptive: true },
  { id: "setup_install", label: "What you install", descriptive: true },
];

const ALERT_ROWS: RowDef[] = [
  { id: "alert_channels", label: "Where alerts go", descriptive: true },
  { id: "alert_rules", label: "Alert rules", descriptive: true },
];

/** What one page needs to turn a row into two table cells. */
type Readers = {
  name: string;
  known: Set<number>;
  superflow: (id: RowId) => Cell;
  competitor: (id: RowId) => Cell;
};

/** " [1] [4]" for the sources a cell cites that the page lists. */
function sourceMarks(sources: number[] | undefined, known: Set<number>): string {
  try {
    const marks = knownSources(sources, known).map((n) => `[${n}]`);
    return marks.length ? ` ${marks.join(" ")}` : "";
  } catch {
    return "";
  }
}

/**
 * One fact cell as text: the mark's words, then the note, then source numbers.
 * A descriptive row has no mark, so it reads as the note alone.
 */
function cellText(cell: Cell, descriptive: boolean, known: Set<number>): string {
  try {
    const note = cell?.note?.trim() ?? "";
    const marks = sourceMarks(cell?.sources, known);
    if (cell?.state === "unknown" && !note) {
      return `${STATE_LABELS.unknown}.${marks}`;
    }
    if (descriptive) {
      return `${note}${marks}`;
    }
    const label = STATE_LABELS[cell?.state ?? "unknown"];
    return `${label}.${note ? ` ${note}` : ""}${marks}`;
  } catch {
    return STATE_LABELS.unknown;
  }
}

/** A three-column table: the row label, Superflow's cell, the other tool's cell. */
function rowsTable(first: string, rows: RowDef[], readers: Readers): AgentDocSection["table"] {
  return {
    headers: [first, SUPERFLOW_NAME, readers.name],
    rows: rows.map((row) => [
      row.label,
      cellText(readers.superflow(row.id), Boolean(row.descriptive), new Set()),
      cellText(readers.competitor(row.id), Boolean(row.descriptive), readers.known),
    ]),
  };
}

/** "9 yes, 4 in part, 5 no" for one side of the coverage rows. */
function tallyText(tally: Tally): string {
  try {
    return STATE_ORDER.filter((state) => tally[state] > 0)
      .map((state) => `${tally[state]} ${STATE_LABELS[state].toLowerCase()}`)
      .join(", ");
  } catch {
    return "";
  }
}

/** One cadence cell: yes or no for the slot, plus the slot's own note. */
function slotText(cadence: Cadence | undefined, slot: SlotId): string {
  try {
    if (!cadence?.slots) {
      return STATE_LABELS.unknown;
    }
    const on = cadence.slots.includes(slot);
    const note = cadence.slotNotes?.[slot];
    return `${on ? "Yes" : "No"}.${note ? ` ${note}` : ""}`;
  } catch {
    return STATE_LABELS.unknown;
  }
}

/** The price section: how each side charges, then the other tool's plans. */
function pricingSection(page: MonitoringComparisonPage, readers: Readers): AgentDocSection {
  const pricing = page.pricing;
  const marks = sourceMarks(pricing?.sources, readers.known);
  const lines = [
    `${SUPERFLOW_NAME}: ${superflowStartingPrice()} The full plan list is on the pricing page.`,
    pricing?.summary ? `${readers.name}: ${pricing.summary}${marks}` : `${readers.name}: ${STATE_LABELS.unknown}.`,
  ];
  const bullets = [
    pricing?.meteredOn ? `**What ${readers.name} charges by**: ${pricing.meteredOn}` : "",
    pricing?.freeTier ? `**Free plan or trial**: ${pricing.freeTier}` : "",
    pricing?.contract ? `**Contract**: ${pricing.contract}` : "",
  ].filter(Boolean);
  const plans = pricing?.plans ?? [];
  return {
    heading: "What it costs",
    body: lines,
    bullets,
    ...(plans.length
      ? {
          table: {
            headers: [`${readers.name} plan`, "Price", "Includes"],
            rows: plans.map((plan) => [
              plan.name,
              [plan.price, plan.period].filter(Boolean).join(" "),
              (plan.includes ?? []).join("; "),
            ]),
          },
        }
      : {}),
  };
}

/**
 * Build the Markdown document for one published page.
 *
 * @param page - The page content.
 * @returns The document the renderer turns into Markdown.
 */
export function monitoringComparisonToAgentDoc(page: MonitoringComparisonPage): AgentDoc {
  const name = page.competitor.name;
  const sources = listSources(page);
  const known = new Set(sources.map((source) => source.n));
  const readers: Readers = {
    name,
    known,
    superflow: superflowCell,
    competitor: (id) => competitorCell(page, id, known),
  };
  const total = COVERAGE_ROWS.length;
  const picks = page.hero ?? {};

  const sections: AgentDocSection[] = [
    {
      heading: "The short answer",
      body: [page.hero?.summary ?? ""].filter(Boolean),
    },
    ...(picks.pickSuperflow?.length
      ? [{ heading: `Pick ${SUPERFLOW_NAME} when`, bullets: picks.pickSuperflow }]
      : []),
    ...(picks.pickCompetitor?.length
      ? [{ heading: `Pick ${name} when`, bullets: picks.pickCompetitor }]
      : []),
    { heading: "Setup", table: rowsTable("Question", SETUP_ROWS, readers) },
    ...COVERAGE_GROUPS.map((group) => ({
      heading: `What each one watches: ${group.title.replace(/\?$/, "").toLowerCase()}`,
      table: rowsTable("Check", group.rows, readers),
    })),
    {
      heading: "How often each one looks",
      body: [
        `${SUPERFLOW_NAME}: ${SUPERFLOW_CADENCE.detail ?? ""}`,
        page.cadence?.detail
          ? `${name}: ${page.cadence.detail}${sourceMarks(page.cadence.sources, readers.known)}`
          : `${name}: ${STATE_LABELS.unknown}.`,
      ],
      table: {
        headers: ["Timing", SUPERFLOW_NAME, name],
        rows: CADENCE_SLOTS.map((slot) => [
          slot.label,
          slotText(SUPERFLOW_CADENCE, slot.id),
          slotText(page.cadence, slot.id),
        ]),
      },
    },
    { heading: "Alerts", table: rowsTable("Question", ALERT_ROWS, readers) },
    { heading: "Client reports", table: rowsTable("Question", REPORT_ROWS, readers) },
    ...SCOPE_GROUPS.map((group) => ({
      heading: group.title,
      table: rowsTable("Question", group.rows, readers),
    })),
    pricingSection(page, readers),
    ...(page.strengths?.length
      ? [
          {
            heading: `Where ${name} is the better pick`,
            body: [`${name} does these things. ${SUPERFLOW_NAME} does not, or does less.`],
            bullets: page.strengths.map(
              (strength) => `${strength.text}${sourceMarks(strength.sources, readers.known)}`,
            ),
          },
        ]
      : []),
    ...(sources.length
      ? [
          {
            heading: "Sources",
            body: [
              `Every fact about ${name} comes from its own public pages. The numbers in the tables point here.`,
            ],
            bullets: sources.map(
              (source) =>
                `[${source.n}] ${source.title}: ${source.url}${source.checkedOn ? ` (read ${source.checkedOn})` : ""}`,
            ),
          },
        ]
      : []),
  ];

  return {
    title: monitoringComparisonLabel(name),
    summary: monitoringComparisonMetaDescription(page),
    path: monitoringComparisonPath(page.slug),
    kind: "Comparison",
    facts: [
      {
        label: "Compares",
        value: `${SUPERFLOW_NAME} and ${name}${page.competitor.kind ? ` (${page.competitor.kind})` : ""}`,
      },
      ...(page.checkedOn ? [{ label: `${name} facts read on`, value: page.checkedOn }] : []),
      {
        label: "Who wrote it",
        value: `${SUPERFLOW_NAME}. What it says about ${name} comes from ${name}'s own public pages, listed under Sources.`,
      },
      {
        label: `${SUPERFLOW_NAME}, of ${total} checks`,
        value: tallyText(tallyRows(COVERAGE_ROWS, readers.superflow)),
      },
      {
        label: `${name}, of ${total} checks`,
        value: tallyText(tallyRows(COVERAGE_ROWS, readers.competitor)),
      },
    ],
    sections,
    faq: (page.faq ?? []).map(({ question, answer }) => ({ question, answer })),
    related: [
      { title: "All comparisons", path: MONITORING_COMPARISON_BASE_PATH },
      { title: "Site monitoring", path: MONITORING_PATH },
      { title: "Pricing", path: "/pricing" },
    ],
  };
}

/**
 * The Markdown document behind a /comparisons/<slug> path, when the slug is a
 * published monitoring comparison page.
 *
 * @param publicSlug - The slug from the URL, e.g. "superflow-vs-oh-dear".
 * @returns The document, or null so the caller can try Sanity.
 */
export function resolveMonitoringComparisonDoc(publicSlug: string): AgentDoc | null {
  try {
    const page = getPublishedMonitoringComparisonPage(publicSlug);
    return page ? monitoringComparisonToAgentDoc(page) : null;
  } catch {
    return null;
  }
}
