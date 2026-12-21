import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import cmp from "@/components/comparison-2026/comparison.module.css";
import {
  BOOK_DEMO_PATH,
  SIGNUP_URL,
  SuperflowPricingSummary,
  ToolNameWithLogo,
} from "@/components/comparison-2026/ComparisonSections";
import { getToolLogoSrc } from "@/components/comparison-2026/toolLogos";
import { SITE_AGENTS_AVAILABILITY } from "@/components/pricing-2026/site-agents-data";
import { SUPERFLOW_VS_DISCLOSURE } from "@/lib/comparison-disclosure";

import s from "./MonitoringComparison.module.css";
import { COVERAGE_ROWS, knownSources, tallyRows, type Tally } from "./normalize";
import {
  CADENCE_SLOTS,
  COVERAGE_GROUPS,
  REPORT_ROWS,
  SCOPE_GROUPS,
  STATE_LABELS,
  STATE_ORDER,
  type RowDef,
  type RowGroup,
} from "./rows";
import {
  SUPERFLOW_ALERT_CHANNELS,
  SUPERFLOW_CADENCE,
  SUPERFLOW_NAME,
  superflowStartingPrice,
} from "./superflow-facts";
import type {
  Cadence,
  Cell,
  CellState,
  ComparisonSource,
  MonitoringComparisonPage,
  RowId,
  SlotId,
} from "./types";

/** Anchor id of the Sources section. Cells and the hero link here. */
export const SOURCES_ANCHOR = "sources";

/** CTA microcopy for monitoring pages. Each part matches the product or /pricing. */
export const MONITORING_CTA_MICROCOPY = "Free to start. No credit card. Add a site by its URL.";

/**
 * What every section needs: the page, the competitor's display name, the set
 * of source numbers that can be linked, and a cell reader for each side.
 */
export type SectionContext = {
  page: MonitoringComparisonPage;
  competitorName: string;
  known: Set<number>;
  superflow: (id: RowId) => Cell;
  competitor: (id: RowId) => Cell;
};

/* ------------------------------------------------------------------ marks */

const STATE_CLASS: Record<CellState, string> = {
  yes: s.markYes,
  partial: s.markPartial,
  no: s.markNo,
  unknown: s.markUnknown,
};

/**
 * The glyph for one state. Each state has its own shape (filled check, half
 * disc, crossed ring, dashed ring), so the four read apart without color.
 */
function StateGlyph({ state }: { state: CellState }) {
  try {
    return (
      <svg className={s.markGlyph} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
        {state === "yes" ? (
          <>
            <circle cx="9" cy="9" r="8" fill="currentColor" />
            <path d="M5.2 9.3l2.5 2.5 5.1-5.4" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : null}
        {state === "partial" ? (
          <>
            <circle cx="9" cy="9" r="7.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M9 1.9a7.1 7.1 0 0 0 0 14.2z" fill="currentColor" />
          </>
        ) : null}
        {state === "no" ? (
          <>
            <circle cx="9" cy="9" r="7.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M6.2 6.2l5.6 5.6M11.8 6.2l-5.6 5.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : null}
        {state === "unknown" ? (
          <>
            <circle cx="9" cy="9" r="7.1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.6 2.4" />
            <circle cx="9" cy="9" r="1.4" fill="currentColor" />
          </>
        ) : null}
      </svg>
    );
  } catch {
    return null;
  }
}

/** A state mark: the glyph plus its words, e.g. "In part". */
export function StateMark({ state, label }: { state: CellState; label?: string }) {
  try {
    return (
      <span className={`${s.mark} ${STATE_CLASS[state] ?? s.markUnknown}`}>
        <StateGlyph state={state} />
        <span className={s.markLabel}>{label ?? STATE_LABELS[state] ?? STATE_LABELS.unknown}</span>
      </span>
    );
  } catch {
    return null;
  }
}

/** Small numbered links to the Sources list. */
export function SourceRefs({ sources }: { sources?: number[] }) {
  try {
    if (!sources || sources.length === 0) {
      return null;
    }
    return (
      <span className={s.refs}>
        {sources.map((n) => (
          <a key={n} className={s.ref} href={`#source-${n}`} aria-label={`Source ${n}`}>
            {n}
          </a>
        ))}
      </span>
    );
  } catch {
    return null;
  }
}

/**
 * One fact cell: mark, note, sources. A descriptive row with a plain yes
 * shows the note alone.
 */
export function FactCell({ cell, descriptive = false }: { cell: Cell; descriptive?: boolean }) {
  try {
    const state = cell?.state ?? "unknown";
    const hideMark = descriptive && state === "yes" && Boolean(cell?.note);
    return (
      <div className={s.fact}>
        {hideMark ? null : <StateMark state={state} />}
        {cell?.note ? (
          <p className={s.factNote}>
            {cell.note} <SourceRefs sources={cell.sources} />
          </p>
        ) : (
          <SourceRefs sources={cell?.sources} />
        )}
      </div>
    );
  } catch {
    return null;
  }
}

/** The four marks with their meaning, shown above the coverage matrix. */
function StateLegend() {
  try {
    return (
      <ul className={s.legend} aria-label="What the marks mean">
        {STATE_ORDER.map((state) => (
          <li key={state}>
            <StateMark state={state} />
          </li>
        ))}
      </ul>
    );
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------ shared table */

type CompareRow = { key: string; label: string; left: ReactNode; right: ReactNode };
type CompareGroup = { id: string; title?: string; rows: CompareRow[] };

/**
 * The three-column compare table: row label, Superflow, competitor. Real
 * table markup with explicit roles, so it keeps its table meaning on phones,
 * where each row stacks its label above the two cells.
 */
function CompareTable({
  caption,
  firstColumn,
  competitorName,
  groups,
}: {
  caption: string;
  firstColumn: string;
  competitorName: string;
  groups: CompareGroup[];
}) {
  try {
    const visible = groups.filter((group) => group.rows.length > 0);
    if (visible.length === 0) {
      return null;
    }
    return (
      <div className={s.tableWrap}>
        <table className={s.table} role="table">
          <caption className={s.srOnly}>{caption}</caption>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col" className={s.colLabel}>
                {firstColumn}
              </th>
              <th role="columnheader" scope="col" className={`${s.colProduct} ${s.colSuperflow}`}>
                <ToolNameWithLogo name={SUPERFLOW_NAME} size={20} />
              </th>
              <th role="columnheader" scope="col" className={s.colProduct}>
                <ToolNameWithLogo name={competitorName} size={20} />
              </th>
            </tr>
          </thead>
          {visible.map((group) => (
            <tbody key={group.id} role="rowgroup">
              {group.title ? (
                <tr role="row" className={s.groupRow}>
                  <th role="columnheader" scope="colgroup" colSpan={3} className={s.groupHead}>
                    {group.title}
                  </th>
                </tr>
              ) : null}
              {group.rows.map((row) => (
                <tr key={row.key} role="row" className={s.row}>
                  <th role="rowheader" scope="row" className={s.rowLabel}>
                    {row.label}
                  </th>
                  <td role="cell" className={`${s.cell} ${s.cellSuperflow}`}>
                    <span className={s.cellProduct} aria-hidden="true">
                      {SUPERFLOW_NAME}
                    </span>
                    {row.left}
                  </td>
                  <td role="cell" className={s.cell}>
                    <span className={s.cellProduct} aria-hidden="true">
                      {competitorName}
                    </span>
                    {row.right}
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    );
  } catch {
    return null;
  }
}

/** Turn row groups into table groups of fact cells. */
function factGroups(groups: RowGroup[], ctx: SectionContext): CompareGroup[] {
  try {
    return groups.map((group) => ({
      id: group.id,
      title: group.title,
      rows: group.rows.map((row) => ({
        key: row.id,
        label: row.label,
        left: <FactCell cell={ctx.superflow(row.id)} descriptive={row.descriptive} />,
        right: <FactCell cell={ctx.competitor(row.id)} descriptive={row.descriptive} />,
      })),
    }));
  } catch {
    return [];
  }
}

/** Section header: kicker, heading, optional lead. */
function SectionHead({ kicker, heading, lead }: { kicker: string; heading: string; lead?: string }) {
  try {
    return (
      <>
        <p className={cmp.sectionKicker}>{kicker}</p>
        <h2 className={cmp.sectionHeading}>{heading}</h2>
        {lead ? <p className={cmp.sectionLead}>{lead}</p> : null}
      </>
    );
  } catch {
    return null;
  }
}

/** A plain text cell that falls back to "Not stated on their site". */
function TextOrUnknown({ text, sources }: { text?: string; sources?: number[] }) {
  try {
    if (!text) {
      return <StateMark state="unknown" />;
    }
    return (
      <p className={s.factNote}>
        {text} <SourceRefs sources={sources} />
      </p>
    );
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------- hero */

function PickCard({ name, bullets }: { name: string; bullets: string[] }) {
  try {
    const logoSrc = getToolLogoSrc(name);
    return (
      <div className={cmp.pickCard}>
        {logoSrc ? (
          <Image src={logoSrc} alt="" aria-hidden="true" width={40} height={40} className={cmp.pickCardLogo} unoptimized />
        ) : (
          <span className={s.pickMonogram} aria-hidden="true">
            {(name ?? "").trim().charAt(0).toUpperCase()}
          </span>
        )}
        <div className={cmp.pickCardBody}>
          <p className={cmp.pickCardTitle}>Pick {name} if</p>
          <ul className={s.pickList}>
            {bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}

/** Banner for layout samples, so no reader takes a placeholder for a fact. */
function SampleBanner() {
  try {
    return (
      <p className={s.sampleBanner} role="note">
        <strong>Layout sample.</strong> Competitor facts on this page are placeholders.
      </p>
    );
  } catch {
    return null;
  }
}

/**
 * Hero: kicker, H1, one summary sentence, the two pick cards, and the line
 * that says when the facts were checked, linking to Sources.
 */
export function HeroSection({ ctx }: { ctx: SectionContext }) {
  try {
    const { page, competitorName } = ctx;
    const pickSuperflow = page?.hero?.pickSuperflow ?? [];
    const pickCompetitor = page?.hero?.pickCompetitor ?? [];
    const hasSources = ctx.known.size > 0;
    const checkedLine = page?.checkedOn
      ? `Facts checked ${page.checkedOn} on each vendor's own site`
      : "Facts checked on each vendor's own site";
    return (
      <header className={cmp.hero}>
        <div className={`${cmp.heroInner} ${cmp.heroInnerWide}`}>
          {page?.sample ? <SampleBanner /> : null}
          <div className={cmp.heroSplit}>
            <div className={cmp.heroSplitMain}>
              <p className={cmp.heroKicker}>{page?.hero?.kicker ?? "Monitoring comparison"}</p>
              <h1 className={cmp.heroHeadline}>
                {SUPERFLOW_NAME} vs {competitorName}
              </h1>
            </div>
            <div className={cmp.heroSplitAside}>
              {page?.hero?.summary ? <p className={cmp.heroStandfirst}>{page.hero.summary}</p> : null}
            </div>
          </div>

          {pickSuperflow.length > 0 || pickCompetitor.length > 0 ? (
            <div className={cmp.pickCardsWrap}>
              {pickSuperflow.length > 0 ? <PickCard name={SUPERFLOW_NAME} bullets={pickSuperflow} /> : null}
              {pickCompetitor.length > 0 ? <PickCard name={competitorName} bullets={pickCompetitor} /> : null}
            </div>
          ) : null}

          <div className={cmp.heroFootnotes}>
            <p className={cmp.heroFootnoteLead}>{SUPERFLOW_VS_DISCLOSURE}</p>
            <p className={cmp.heroFootnoteFine}>
              {hasSources ? (
                <a className={s.footnoteLink} href={`#${SOURCES_ANCHOR}`}>
                  {checkedLine}
                </a>
              ) : (
                checkedLine
              )}
              .
            </p>
          </div>
        </div>
        <div className={cmp.heroFade} aria-hidden="true" />
      </header>
    );
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------- at a glance */

const TALLY_WORDS: Record<CellState, string> = {
  yes: "yes",
  partial: "in part",
  no: "no",
  unknown: "not stated",
};

/** "10 yes, 2 in part, 6 no" as marks, out of the coverage rows. */
function TallyLine({ tally, total }: { tally: Tally; total: number }) {
  try {
    return (
      <div className={s.fact}>
        <ul className={s.tally}>
          {STATE_ORDER.filter((state) => tally[state] > 0).map((state) => (
            <li key={state}>
              <StateMark state={state} label={`${tally[state]} ${TALLY_WORDS[state]}`} />
            </li>
          ))}
        </ul>
        <p className={s.factHint}>Of the {total} checks compared below.</p>
      </div>
    );
  } catch {
    return null;
  }
}

/** The shortest honest "starts at" line for the competitor. */
function competitorStartingPrice(page: MonitoringComparisonPage): string | undefined {
  try {
    const pricing = page?.pricing;
    if (!pricing) {
      return undefined;
    }
    if (!pricing.publicPricing) {
      return "No public price.";
    }
    if (pricing.startingPrice) {
      return pricing.startingPrice;
    }
    const first = pricing.plans?.[0];
    if (!first) {
      return undefined;
    }
    return [`${first.name}: ${first.price}`, first.period].filter(Boolean).join(" ");
  } catch {
    return undefined;
  }
}

/** Five rows side by side: setup, checks, cadence, client report, price. */
export function GlanceSection({ ctx }: { ctx: SectionContext }) {
  try {
    const { page, competitorName } = ctx;
    const total = COVERAGE_ROWS.length;
    const setupLeft = [ctx.superflow("setup_how").note, ctx.superflow("setup_install").note].filter(Boolean).join(" ");
    const setupHow = ctx.competitor("setup_how");
    const setupInstall = ctx.competitor("setup_install");
    const setupRight = [setupHow.note, setupInstall.note].filter(Boolean).join(" ");
    const setupSources = knownSources([...(setupHow.sources ?? []), ...(setupInstall.sources ?? [])], ctx.known);
    const pricingSources = knownSources(page?.pricing?.sources, ctx.known);
    const rows: CompareRow[] = [
      {
        key: "setup",
        label: "Setup",
        left: <TextOrUnknown text={setupLeft} />,
        right: <TextOrUnknown text={setupRight} sources={setupSources} />,
      },
      {
        key: "checks",
        label: "What it checks",
        left: <TallyLine tally={tallyRows(COVERAGE_ROWS, ctx.superflow)} total={total} />,
        right: <TallyLine tally={tallyRows(COVERAGE_ROWS, ctx.competitor)} total={total} />,
      },
      {
        key: "cadence",
        label: "How often",
        left: <TextOrUnknown text={SUPERFLOW_CADENCE.detail} />,
        right: <TextOrUnknown text={page?.cadence?.detail} sources={knownSources(page?.cadence?.sources, ctx.known)} />,
      },
      {
        key: "report",
        label: "Client report",
        left: <FactCell cell={ctx.superflow("client_report")} />,
        right: <FactCell cell={ctx.competitor("client_report")} />,
      },
      {
        key: "price",
        label: "Starting price",
        left: <TextOrUnknown text={superflowStartingPrice()} />,
        right: <TextOrUnknown text={competitorStartingPrice(page)} sources={pricingSources} />,
      },
    ];
    return (
      <section className={cmp.section} aria-labelledby="glance-heading">
        <p className={cmp.sectionKicker}>At a glance</p>
        <h2 id="glance-heading" className={cmp.sectionHeading}>
          The short version.
        </h2>
        <CompareTable
          caption={`${SUPERFLOW_NAME} and ${competitorName} at a glance`}
          firstColumn="Question"
          competitorName={competitorName}
          groups={[{ id: "glance", rows }]}
        />
      </section>
    );
  } catch {
    return null;
  }
}

/* ---------------------------------------------------------------- coverage */

/** The centerpiece: what each product watches, in three groups. */
export function CoverageSection({ ctx }: { ctx: SectionContext }) {
  try {
    const groups = factGroups(COVERAGE_GROUPS, ctx);
    if (groups.every((group) => group.rows.length === 0)) {
      return null;
    }
    return (
      <section className={cmp.section} id="coverage" data-shot="matrix">
        <SectionHead
          kicker="Coverage"
          heading="What each one watches."
          lead="Each mark comes from the vendor's own site. A dashed mark means their site does not say, so we do not guess."
        />
        <StateLegend />
        <CompareTable
          caption={`What ${SUPERFLOW_NAME} and ${ctx.competitorName} each watch`}
          firstColumn="Check"
          competitorName={ctx.competitorName}
          groups={groups}
        />
      </section>
    );
  } catch {
    return null;
  }
}

/* ----------------------------------------------------------------- cadence */

function SlotCell({ on, tone }: { on: boolean; tone: "superflow" | "competitor" }) {
  try {
    const toneClass = tone === "superflow" ? s.slotSuperflow : s.slotCompetitor;
    return (
      <span role="cell" className={`${s.slot} ${on ? `${s.slotOn} ${toneClass}` : s.slotOff}`}>
        {on ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        ) : (
          <i aria-hidden="true" />
        )}
        <span className={s.srOnly}>{on ? "Yes" : "Not listed"}</span>
      </span>
    );
  } catch {
    return null;
  }
}

/** The detail card under the lanes for one product. */
function CadenceDetail({
  name,
  cadence,
  schedule,
  triggers,
  lead,
  known,
}: {
  name: string;
  cadence?: Cadence;
  schedule: Cell;
  triggers: Cell;
  lead?: boolean;
  known: Set<number>;
}) {
  try {
    const notes = CADENCE_SLOTS.filter((slot) => cadence?.slotNotes?.[slot.id]);
    return (
      <div className={`${cmp.factCard} ${lead ? cmp.factCardLead : ""}`}>
        <p className={cmp.factCardName}>
          <ToolNameWithLogo name={name} size={24} />
        </p>
        <TextOrUnknown text={cadence?.detail} sources={knownSources(cadence?.sources, known)} />
        <dl className={s.defList}>
          <div>
            <dt>Full checks</dt>
            <dd>
              <FactCell cell={schedule} descriptive />
            </dd>
          </div>
          <div>
            <dt>Other ways a check starts</dt>
            <dd>
              <FactCell cell={triggers} descriptive />
            </dd>
          </div>
          {notes.map((slot) => (
            <div key={slot.id}>
              <dt>{slot.label}</dt>
              <dd>
                <p className={s.factNote}>{cadence?.slotNotes?.[slot.id]}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    );
  } catch {
    return null;
  }
}

/**
 * "How often it looks": one lane for each product on a shared scale. On wide
 * screens the lanes run left to right. On phones each slot becomes a line
 * with the two products side by side.
 */
export function CadenceSection({ ctx }: { ctx: SectionContext }) {
  try {
    const { page, competitorName } = ctx;
    const superflowSlots = new Set<SlotId>(SUPERFLOW_CADENCE.slots ?? []);
    const competitorSlots = new Set<SlotId>(page?.cadence?.slots ?? []);
    const firstEvent = CADENCE_SLOTS.find((slot) => slot.kind === "event")?.id;
    const firstSchedule = CADENCE_SLOTS.find((slot) => slot.kind === "schedule")?.id;
    return (
      <section className={cmp.section} id="cadence" data-shot="cadence">
        <SectionHead
          kicker="Cadence"
          heading="How often it looks."
          lead="A filled slot means the product can start a check that way. An empty slot means its site does not list it."
        />
        <div className={s.cadence} role="table" aria-label={`How often ${SUPERFLOW_NAME} and ${competitorName} look`}>
          <div role="row" className={`${s.cadenceCol} ${s.cadenceHead}`}>
            <span role="columnheader" className={s.cadenceCorner}>
              A check starts
            </span>
            <span role="columnheader" className={s.laneName}>
              <ToolNameWithLogo name={SUPERFLOW_NAME} size={18} />
            </span>
            <span role="columnheader" className={s.laneName}>
              <ToolNameWithLogo name={competitorName} size={18} />
            </span>
          </div>
          {CADENCE_SLOTS.map((slot) => (
            <div
              key={slot.id}
              role="row"
              className={`${s.cadenceCol} ${slot.id === firstEvent ? s.cadenceColBreak : ""}`}
            >
              <span role="rowheader" className={s.slotLabel}>
                {slot.id === firstSchedule ? <small>On a schedule</small> : null}
                {slot.id === firstEvent ? <small>On an event</small> : null}
                {slot.label}
              </span>
              <SlotCell on={superflowSlots.has(slot.id)} tone="superflow" />
              <SlotCell on={competitorSlots.has(slot.id)} tone="competitor" />
            </div>
          ))}
        </div>
        <div className={`${cmp.cardPair} ${s.cardPairGap}`}>
          <CadenceDetail
            name={SUPERFLOW_NAME}
            cadence={SUPERFLOW_CADENCE}
            schedule={ctx.superflow("schedule")}
            triggers={ctx.superflow("triggers")}
            known={ctx.known}
            lead
          />
          <CadenceDetail
            name={competitorName}
            cadence={page?.cadence}
            schedule={ctx.competitor("schedule")}
            triggers={ctx.competitor("triggers")}
            known={ctx.known}
          />
        </div>
      </section>
    );
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ alerts */

function AlertCard({
  name,
  channels,
  channelCell,
  rulesCell,
  lead,
}: {
  name: string;
  channels: string[];
  channelCell: Cell;
  rulesCell: Cell;
  lead?: boolean;
}) {
  try {
    return (
      <div className={`${cmp.factCard} ${lead ? cmp.factCardLead : ""}`}>
        <p className={cmp.factCardName}>
          <ToolNameWithLogo name={name} size={24} />
        </p>
        <div className={s.cardBlock}>
          <p className={s.blockLabel}>Alert channels</p>
          {channels.length > 0 ? (
            <ul className={s.chips}>
              {channels.map((channel) => (
                <li key={channel} className={s.chip}>
                  {channel}
                </li>
              ))}
            </ul>
          ) : (
            <StateMark state="unknown" />
          )}
          {channelCell?.note ? (
            <p className={s.factNote}>
              {channelCell.note} <SourceRefs sources={channelCell.sources} />
            </p>
          ) : (
            <SourceRefs sources={channelCell?.sources} />
          )}
        </div>
        <div className={`${s.cardBlock} ${s.cardBlockRuled}`}>
          <p className={s.blockLabel}>Alert rules</p>
          <p className={s.blockHint}>On-call, escalation, thresholds, maintenance windows.</p>
          <FactCell cell={rulesCell} />
        </div>
      </div>
    );
  } catch {
    return null;
  }
}

/** "When something is wrong": channels as chips, plus the alert rules row. */
export function AlertsSection({ ctx }: { ctx: SectionContext }) {
  try {
    return (
      <section className={cmp.section} id="alerts">
        <SectionHead kicker="Alerts" heading="When something is wrong." lead="Where each product sends the news, and what rules you can set." />
        <div className={cmp.cardPair}>
          <AlertCard
            name={SUPERFLOW_NAME}
            channels={SUPERFLOW_ALERT_CHANNELS}
            channelCell={ctx.superflow("alert_channels")}
            rulesCell={ctx.superflow("alert_rules")}
            lead
          />
          <AlertCard
            name={ctx.competitorName}
            channels={ctx.page?.alertChannels ?? []}
            channelCell={ctx.competitor("alert_channels")}
            rulesCell={ctx.competitor("alert_rules")}
          />
        </div>
      </section>
    );
  } catch {
    return null;
  }
}

/* ----------------------------------------------------------------- reports */

function ReportCard({
  name,
  rows,
  cellFor,
  lead,
}: {
  name: string;
  rows: RowDef[];
  cellFor: (id: RowId) => Cell;
  lead?: boolean;
}) {
  try {
    return (
      <div className={`${cmp.factCard} ${lead ? cmp.factCardLead : ""}`}>
        <p className={cmp.factCardName}>
          <ToolNameWithLogo name={name} size={24} />
        </p>
        <dl className={`${s.defList} ${s.defListWide}`}>
          {rows.map((row) => (
            <div key={row.id}>
              <dt>{row.label}</dt>
              <dd>
                <FactCell cell={cellFor(row.id)} descriptive={row.descriptive} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    );
  } catch {
    return null;
  }
}

/** "What your client sees": two report cards side by side. */
export function ReportsSection({ ctx }: { ctx: SectionContext }) {
  try {
    if (REPORT_ROWS.length === 0) {
      return null;
    }
    return (
      <section className={cmp.section} id="reports">
        <SectionHead kicker="Client reporting" heading="What your client sees." lead="The report each product can put in front of your client." />
        <div className={cmp.cardPair}>
          <ReportCard name={SUPERFLOW_NAME} rows={REPORT_ROWS} cellFor={ctx.superflow} lead />
          <ReportCard name={ctx.competitorName} rows={REPORT_ROWS} cellFor={ctx.competitor} />
        </div>
      </section>
    );
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------- scope */

/** Scope and output: a compact table of how far each goes and what comes back. */
export function ScopeSection({ ctx }: { ctx: SectionContext }) {
  try {
    const groups = factGroups(SCOPE_GROUPS, ctx);
    if (groups.every((group) => group.rows.length === 0)) {
      return null;
    }
    return (
      <section className={cmp.section} id="scope">
        <SectionHead kicker="Scope and output" heading="How far it goes and what you get back." />
        <CompareTable
          caption={`Scope and output of ${SUPERFLOW_NAME} and ${ctx.competitorName}`}
          firstColumn="Question"
          competitorName={ctx.competitorName}
          groups={groups}
        />
      </section>
    );
  } catch {
    return null;
  }
}

/* ----------------------------------------------------------------- pricing */

function CompetitorPricingCard({ ctx }: { ctx: SectionContext }) {
  try {
    const { page, competitorName } = ctx;
    const pricing = page?.pricing;
    const sources = knownSources(pricing?.sources, ctx.known);
    const plans = pricing?.plans ?? [];
    const extras = [
      { label: "You pay for", value: pricing?.meteredOn },
      { label: "Free plan or trial", value: pricing?.freeTier },
      { label: "Contract", value: pricing?.contract },
    ].filter((item) => Boolean(item.value));

    return (
      <div className={cmp.factCard}>
        <p className={cmp.factCardName}>
          <ToolNameWithLogo name={competitorName} size={24} />
        </p>

        {!pricing ? <StateMark state="unknown" /> : null}

        {pricing && !pricing.publicPricing ? (
          <div className={s.noPrice}>
            <p className={s.noPriceTitle}>No public price.</p>
            <p className={s.factNote}>
              {pricing.summary ?? `${competitorName} does not list prices on its site.`} <SourceRefs sources={sources} />
            </p>
          </div>
        ) : null}

        {pricing && pricing.publicPricing ? (
          <>
            {pricing.summary ? (
              <p className={s.factNote}>
                {pricing.summary} <SourceRefs sources={sources} />
              </p>
            ) : (
              <SourceRefs sources={sources} />
            )}
            {plans.length > 0 ? (
              <div className={cmp.pricingTiers}>
                {plans.map((plan) => (
                  <div key={plan.name} className={cmp.pricingTierRow}>
                    <p className={cmp.pricingTierHead}>
                      <span className={cmp.pricingTierName}>{plan.name}</span>
                      <span className={`${cmp.pricingTierPrice} ${s.planPrice}`}>
                        {[plan.price, plan.period].filter(Boolean).join(" ")}
                      </span>
                    </p>
                    {plan.includes && plan.includes.length > 0 ? (
                      <p className={cmp.pricingTierDetail}>{plan.includes.join(" ")}</p>
                    ) : null}
                  </div>
                ))}
                <p className={s.factHint}>Prices are shown in the currency on {competitorName}&apos;s own price page.</p>
              </div>
            ) : (
              <StateMark state="unknown" label="Plans not stated on their site" />
            )}
          </>
        ) : null}

        {extras.length > 0 ? (
          <dl className={`${s.defList} ${s.cardBlockRuled}`}>
            {extras.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>
                  <p className={s.factNote}>{item.value}</p>
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    );
  } catch {
    return null;
  }
}

/**
 * Pricing: Superflow's tiers, read from the pricing module, beside the
 * competitor's plans as their own price page shows them. No cross-vendor
 * math: the two charge for different things.
 */
export function PricingSection({ ctx }: { ctx: SectionContext }) {
  try {
    return (
      <section className={cmp.section} id="pricing" data-shot="pricing">
        <SectionHead
          kicker="Pricing"
          heading="What it costs."
          lead="Each side is shown the way its own price page shows it. The two charge for different things, so we do not convert one into the other."
        />
        <div className={cmp.cardPair}>
          <div className={`${cmp.factCard} ${cmp.factCardLead}`}>
            <p className={cmp.factCardName}>
              <ToolNameWithLogo name={SUPERFLOW_NAME} size={24} />
            </p>
            <SuperflowPricingSummary />
            <p className={s.factHint}>{SITE_AGENTS_AVAILABILITY}</p>
          </div>
          <CompetitorPricingCard ctx={ctx} />
        </div>
      </section>
    );
  } catch {
    return null;
  }
}

/* --------------------------------------------------------------- strengths */

/** "Where {Competitor} is the better pick": their strengths, with sources. */
export function StrengthsSection({ ctx }: { ctx: SectionContext }) {
  try {
    const strengths = (ctx.page?.strengths ?? []).filter((item) => Boolean(item?.text));
    if (strengths.length === 0) {
      return null;
    }
    return (
      <section className={cmp.section} id="strengths">
        <SectionHead
          kicker="The honest part"
          heading={`Where ${ctx.competitorName} is the better pick.`}
          lead={`${ctx.competitorName} does these things. ${SUPERFLOW_NAME} does not, or does less.`}
        />
        <ol className={s.strengths}>
          {strengths.map((item, index) => (
            <li key={item.text} className={s.strength}>
              <span className={s.strengthNumber} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className={s.strengthText}>
                {item.text} <SourceRefs sources={knownSources(item.sources, ctx.known)} />
              </p>
            </li>
          ))}
        </ol>
      </section>
    );
  } catch {
    return null;
  }
}

/* ----------------------------------------------------------------- sources */

/** Protocol and trailing slash stripped, for a compact visible URL. */
function sourceUrlLabel(url: string): string {
  try {
    return (url ?? "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  } catch {
    return url;
  }
}

/** The numbered source list. Every cell reference lands on one of these. */
export function SourcesSection({
  sources,
  competitorName,
  checkedOn,
}: {
  sources: ComparisonSource[];
  competitorName: string;
  checkedOn?: string;
}) {
  try {
    if (sources.length === 0) {
      return null;
    }
    return (
      <section className={cmp.section} id={SOURCES_ANCHOR}>
        <SectionHead
          kicker="Sources"
          heading="Where the facts come from."
          lead={`Facts about ${competitorName} come from the pages below${checkedOn ? `, read on ${checkedOn}` : ""}. Facts about ${SUPERFLOW_NAME} come from the product and our pricing page.`}
        />
        <ol className={s.sources}>
          {sources.map((source) => (
            <li key={source.n} id={`source-${source.n}`} className={s.source} value={source.n}>
              <span className={s.sourceNumber} aria-hidden="true">
                {source.n}
              </span>
              <div className={s.sourceBody}>
                <p className={s.sourceTitle}>{source.title || sourceUrlLabel(source.url)}</p>
                <a className={s.sourceUrl} href={source.url} target="_blank" rel="noopener noreferrer nofollow">
                  {sourceUrlLabel(source.url)}
                </a>
                {source.checkedOn ? <p className={s.sourceDate}>Checked {source.checkedOn}</p> : null}
              </div>
            </li>
          ))}
        </ol>
        <p className={s.factHint}>
          <Link className={cmp.inlineLink} href="/pricing">
            Superflow pricing
          </Link>
        </p>
      </section>
    );
  } catch {
    return null;
  }
}

/* --------------------------------------------------------------- final CTA */

/** The dark closing band, with microcopy that fits monitoring. */
export function MonitoringFinalCta() {
  try {
    return (
      <section className={cmp.section}>
        <div className={cmp.ctaBand}>
          <h2 className={cmp.ctaBandHeadline}>Start watching your client sites.</h2>
          <div className={cmp.heroCtas}>
            <a className={cmp.ctaPrimary} href={SIGNUP_URL}>
              Start free
            </a>
            <Link className={cmp.ctaSecondary} href={BOOK_DEMO_PATH}>
              Book a demo
            </Link>
          </div>
          <p className={cmp.ctaBandMicrocopy}>{MONITORING_CTA_MICROCOPY}</p>
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
