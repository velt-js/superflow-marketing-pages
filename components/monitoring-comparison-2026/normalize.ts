// Helpers that make a page object safe to render: every row has a cell,
// every source number points at a listed source, and empty lists are empty
// arrays instead of undefined.

import { COVERAGE_GROUPS, STATE_ORDER, type RowDef } from "./rows";
import { SUPERFLOW_ROWS } from "./superflow-facts";
import type { Cell, CellState, ComparisonSource, MonitoringComparisonPage, RowId } from "./types";

const UNKNOWN_CELL: Cell = { state: "unknown" };

/** Keep only finite, listed source numbers, in order, without repeats. */
export function knownSources(sources: number[] | undefined, known: Set<number>): number[] {
  try {
    return Array.from(new Set((sources ?? []).filter((n) => known.has(n))));
  } catch {
    return [];
  }
}

/** The sources of a page that can be linked to: a number, a title and a URL. */
export function listSources(page: MonitoringComparisonPage | null | undefined): ComparisonSource[] {
  try {
    return (page?.sources ?? [])
      .filter((source) => Number.isFinite(source?.n) && Boolean(source?.url))
      .slice()
      .sort((a, b) => a.n - b.n);
  } catch {
    return [];
  }
}

/**
 * The competitor's cell for one row. A missing row, or one with a state the
 * layout does not know, reads as "not stated".
 */
export function competitorCell(
  page: MonitoringComparisonPage | null | undefined,
  id: RowId,
  known: Set<number>,
): Cell {
  try {
    const cell = page?.rows?.[id];
    if (!cell || !STATE_ORDER.includes(cell.state)) {
      return UNKNOWN_CELL;
    }
    return { state: cell.state, note: cell.note, sources: knownSources(cell.sources, known) };
  } catch {
    return UNKNOWN_CELL;
  }
}

/** Superflow's cell for one row, from the shared facts. */
export function superflowCell(id: RowId): Cell {
  try {
    return SUPERFLOW_ROWS[id] ?? UNKNOWN_CELL;
  } catch {
    return UNKNOWN_CELL;
  }
}

export type Tally = Record<CellState, number>;

/** Count the states of a set of rows, for the At a glance summary. */
export function tallyRows(rows: RowDef[], cellFor: (id: RowId) => Cell): Tally {
  const tally: Tally = { yes: 0, partial: 0, no: 0, unknown: 0 };
  try {
    for (const row of rows) {
      const state = cellFor(row.id)?.state ?? "unknown";
      tally[state] = (tally[state] ?? 0) + 1;
    }
  } catch {
    // An unreadable row counts as nothing.
  }
  return tally;
}

/** Every row of the coverage matrix, flattened. */
export const COVERAGE_ROWS: RowDef[] = COVERAGE_GROUPS.flatMap((group) => group.rows);

/** One check a side includes, and whether it is only "in part". */
export interface IncludedCheck {
  key: string;
  label: string;
  partial: boolean;
}

/**
 * The checks one side includes: rows marked yes or in part, in matrix order.
 * Rows that are no or not stated are left out.
 *
 * @param rows - The rows to read, usually COVERAGE_ROWS.
 * @param cellFor - The side the list is for.
 * @param skip - Row ids to leave out, such as one the caller names itself.
 * @returns The checks, in matrix order.
 */
export function checksIncluded(
  rows: RowDef[],
  cellFor: (id: RowId) => Cell,
  skip: RowId[] = [],
): IncludedCheck[] {
  try {
    return rows.flatMap((row) => {
      const state = cellFor(row.id)?.state;
      if (skip.includes(row.id) || (state !== "yes" && state !== "partial")) {
        return [];
      }
      return [{ key: row.id, label: row.label, partial: state === "partial" }];
    });
  } catch {
    return [];
  }
}

/** Superflow's own name for "Checks you write", shown last in its list. */
export const BUILD_YOUR_OWN_CHECK = "Build your own check";

/**
 * Superflow's checks for the At a glance list, ending with "Build your own
 * check" in place of the matrix's "Checks you write" row.
 *
 * @param rows - The rows to read, usually COVERAGE_ROWS.
 * @param cellFor - Superflow's cells.
 * @returns The checks, with the custom check last when Superflow has it.
 */
export function superflowChecksIncluded(rows: RowDef[], cellFor: (id: RowId) => Cell): IncludedCheck[] {
  try {
    const custom = cellFor("custom_rules")?.state;
    const list = checksIncluded(rows, cellFor, ["custom_rules"]);
    if (custom === "yes" || custom === "partial") {
      list.push({ key: "custom_rules", label: BUILD_YOUR_OWN_CHECK, partial: custom === "partial" });
    }
    return list;
  } catch {
    return [];
  }
}

/**
 * Check labels as one line for the Markdown copy: "Broken links, spelling and
 * copy errors, uptime check (in part)." A label keeps its capitals when it
 * starts with an acronym.
 *
 * @param checks - The checks to name.
 * @returns The line, or "None." for an empty list.
 */
export function checkLabelList(checks: IncludedCheck[]): string {
  try {
    if (checks.length === 0) {
      return "None.";
    }
    const labels = checks.map((check, index) => {
      const label = check.label;
      const startsWithAcronym = /^[A-Z]{2}/.test(label);
      const shown = index === 0 || startsWithAcronym ? label : label.charAt(0).toLowerCase() + label.slice(1);
      return check.partial ? `${shown} (in part)` : shown;
    });
    return `${labels.join(", ")}.`;
  } catch {
    return "";
  }
}
