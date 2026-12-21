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
