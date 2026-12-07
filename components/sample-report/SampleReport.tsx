"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AGENTS,
  ALL_PASSED,
  BACK_HOME,
  COLLAPSE_ALL,
  COMPARE_LABEL,
  EXPAND_ALL,
  HISTORY_LABEL,
  ISSUES_LABEL,
  NO_MATCH,
  OVERALL_SCORE,
  PASSING_LABEL,
  REPORT_CHECKED,
  REPORT_SITE,
  REPORT_VERSION,
  SCORE_HISTORY,
  SEARCH_LABEL,
  SEVERITY_LABEL,
  SHOW_ALL,
  STATS,
  VERSION_LABEL,
  WORKSPACE_NOTE,
  type Agent,
  type IssueSpot,
} from "./sampleReport.content";
import { Chevron, DoubleCheck, HistoryChart, ScoreRing, Triangle } from "./ReportParts";
import { IssueView } from "./IssueView";
import { SitePreview } from "./SitePreview";
import s from "./SampleReport.module.css";

/** What the left pane shows: a page of the sample site, and the spot ringed on it. */
type Shown = { path: string; spot: IssueSpot | null; agent: string };

const START: Shown = { path: "/", spot: null, agent: "" };

/** Every agent and issue open at the start: the first agent and its first issue, as the real report opens. */
const FIRST_AGENT = AGENTS[0]?.id ?? "";
const FIRST_ISSUE = AGENTS[0]?.issues[0]?.id ?? "";

/** Does an issue, or its agent, match the search? Case-insensitive, on title, problem, agent and pages. */
function matches(agent: Agent, issueText: string, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return agent.name.toLowerCase().includes(q) || issueText.toLowerCase().includes(q);
}

/**
 * The sample report, in the real report's layout: the client's site on the
 * left, and on the right the version header, four stats, the overall score
 * and its history, then every agent with its score and its issues.
 *
 * All of it is plain React state on made-up data (./sampleReport.content):
 * search, the agent filter, open and closed sections, the Where and
 * Comments tabs, and "Open on site", which shows the issue's page on the
 * left with its spot ringed.
 */
export default function SampleReport() {
  const [shown, setShown] = useState<Shown>(START);
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState<string | null>(null);
  const [openAgents, setOpenAgents] = useState<Set<string>>(() => new Set([FIRST_AGENT]));
  const [openIssues, setOpenIssues] = useState<Set<string>>(() => new Set([FIRST_ISSUE]));
  const [openPassing, setOpenPassing] = useState<Set<string>>(() => new Set());
  const [note, setNote] = useState(false);
  const paneRef = useRef<HTMLDivElement>(null);
  const searchId = useId();

  // Bring the ringed spot into view inside the pane (only the pane scrolls).
  useEffect(() => {
    const pane = paneRef.current;
    if (!pane || !shown.spot) return;
    const target = pane.querySelector<HTMLElement>(`[data-target="${shown.spot.target}"]`);
    if (!target) return;
    const top = target.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop;
    pane.scrollTo({ top: Math.max(0, top - pane.clientHeight / 3), behavior: "smooth" });
  }, [shown]);

  const visible = useMemo(
    () =>
      AGENTS.filter((agent) => !only || agent.id === only)
        .map((agent) => ({
          agent,
          issues: agent.issues.filter((issue) =>
            matches(agent, `${issue.title} ${issue.problem} ${issue.spots.map((spot) => spot.path).join(" ")}`, query),
          ),
        }))
        .filter(({ agent, issues }) => !query || issues.length > 0 || matches(agent, "", query)),
    [only, query],
  );

  const toggle = (set: Set<string>, id: string, update: (next: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    update(next);
  };

  const anyOpen = openAgents.size > 0;
  const collapseAll = () => {
    if (anyOpen) {
      setOpenAgents(new Set());
      setOpenIssues(new Set());
      setOpenPassing(new Set());
    } else {
      setOpenAgents(new Set(AGENTS.map((agent) => agent.id)));
    }
  };

  const openSpot = (spot: IssueSpot, agent: string) => {
    setShown({ path: spot.path, spot, agent });
    // On a phone the site sits above the report: take the reader to it.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      paneRef.current?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const goToAgent = (id: string) => {
    setOnly(null);
    setOpenAgents((current) => new Set(current).add(id));
    window.requestAnimationFrame(() => document.getElementById(`agent-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const failing = AGENTS.filter((agent) => agent.issues.length > 0);

  try {
    return (
      <div className={s.shell}>
        <section className={s.previewPane} aria-label={`${REPORT_SITE.name}, ${shown.path}`}>
          <div className={s.browser}>
            <div className={s.browserBar}>
              <button
                type="button"
                className={s.browserBack}
                aria-label={BACK_HOME}
                disabled={shown.path === "/" && !shown.spot}
                onClick={() => setShown(START)}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M8.5 3L4.5 7l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className={s.browserUrl}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2 6.5L7 2l5 4.5V12H8.5V9h-3v3H2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
                {REPORT_SITE.domain}
                <span className={s.browserPath}>{shown.path}</span>
              </span>
            </div>
            <div className={s.browserBody} ref={paneRef}>
              <SitePreview path={shown.path} highlight={shown.spot?.target ?? null} tag={shown.agent} />
            </div>
          </div>
        </section>

        <section className={s.report} aria-labelledby="report-title">
          <header className={s.reportHead}>
            <h1 id="report-title" className={s.version}>
              <span className={s.srOnly}>Sample site care report, </span>
              {VERSION_LABEL(REPORT_VERSION)}
            </h1>
            <p className={s.checked}>
              {REPORT_SITE.name} <span aria-hidden="true">•</span> {REPORT_CHECKED}
            </p>
            <div className={s.versionRow}>
              <button type="button" className={s.versionPick} aria-expanded={note} onClick={() => setNote((v) => !v)}>
                <Chevron open={note} />
                {VERSION_LABEL(REPORT_VERSION)}
              </button>
              <button type="button" className={s.compare} aria-expanded={note} onClick={() => setNote((v) => !v)}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M4 1.5v8M1.5 7L4 9.5 6.5 7M10 12.5v-8M7.5 7L10 4.5 12.5 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {COMPARE_LABEL}
              </button>
            </div>
            {note ? <p className={s.note}>{WORKSPACE_NOTE}</p> : null}
          </header>

          <dl className={s.stats}>
            {STATS.map((stat) => (
              <div key={stat.label} className={s.stat}>
                <dt className={s.statLabel}>{stat.label}</dt>
                <dd className={s.statValue}>{stat.value}</dd>
                <dd className={s.statNote}>{stat.note}</dd>
              </div>
            ))}
          </dl>

          <div className={s.overall}>
            <ScoreRing score={OVERALL_SCORE} size={128} label="overall score" />
          </div>

          <div className={s.history}>
            <HistoryChart points={SCORE_HISTORY} label={HISTORY_LABEL} />
          </div>

          <div className={s.toolbar}>
            <label className={s.search} htmlFor={searchId}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="4.8" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className={s.srOnly}>{SEARCH_LABEL}</span>
              <input id={searchId} type="search" placeholder={SEARCH_LABEL} value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <div className={s.tools}>
              <button type="button" className={s.tool} aria-pressed={only === null} onClick={() => setOnly(null)}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M1.5 2.5h11L8.5 7.5v4l-3 1v-5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
                {SHOW_ALL}
              </button>
              <button type="button" className={s.tool} onClick={collapseAll}>
                {anyOpen ? COLLAPSE_ALL : EXPAND_ALL}
              </button>
            </div>
          </div>

          <ul className={s.rings}>
            {AGENTS.map((agent) => (
              <li key={agent.id}>
                <button type="button" className={s.ringButton} onClick={() => goToAgent(agent.id)}>
                  <ScoreRing score={agent.score} size={76} />
                  <span className={s.ringName}>{agent.name}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className={s.filters}>
            {failing.map((agent) => (
              <button
                key={agent.id}
                type="button"
                className={s.filter}
                aria-pressed={only === agent.id}
                onClick={() => {
                  setOnly(only === agent.id ? null : agent.id);
                  setOpenAgents((current) => new Set(current).add(agent.id));
                }}
              >
                {agent.name}
                <span className={s.count} data-tone={agent.issues.some((issue) => issue.severity === "broken") ? "broken" : "suggestion"}>
                  {String(agent.issues.length).padStart(2, "0")}
                </span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? <p className={s.empty}>{NO_MATCH}</p> : null}

          <div className={s.agents}>
            {visible.map(({ agent, issues }) => {
              const open = openAgents.has(agent.id);
              const broken = agent.issues.some((issue) => issue.severity === "broken");
              const bodyId = `agent-${agent.id}-body`;
              return (
                <article key={agent.id} id={`agent-${agent.id}`} className={s.agent}>
                  <h2 className={s.agentHeading}>
                    <button
                      type="button"
                      className={s.agentButton}
                      aria-expanded={open}
                      aria-controls={bodyId}
                      onClick={() => toggle(openAgents, agent.id, setOpenAgents)}
                    >
                      <span className={s.agentName}>{agent.name}</span>
                      {agent.issues.length ? (
                        <span className={s.count} data-tone={broken ? "broken" : "suggestion"}>
                          {String(agent.issues.length).padStart(2, "0")}
                        </span>
                      ) : (
                        <span className={s.passed}>
                          <DoubleCheck />
                          <span className={s.srOnly}>{ALL_PASSED}</span>
                        </span>
                      )}
                      <Chevron open={open} />
                    </button>
                  </h2>

                  {open ? (
                    <div id={bodyId} className={s.agentBody}>
                      <p className={s.about}>{agent.about}</p>
                      <ul className={s.issues}>
                        {issues.map((issue) => {
                          const issueOpen = openIssues.has(issue.id);
                          const issueBody = `issue-${issue.id}`;
                          return (
                            <li key={issue.id} className={s.issue} data-open={issueOpen ? "" : undefined} data-severity={issue.severity}>
                              <button
                                type="button"
                                className={s.issueRow}
                                aria-expanded={issueOpen}
                                aria-controls={issueBody}
                                onClick={() => toggle(openIssues, issue.id, setOpenIssues)}
                              >
                                <span className={s.severity}>
                                  <Triangle />
                                  <span className={s.srOnly}>{SEVERITY_LABEL[issue.severity]}: </span>
                                </span>
                                <span className={s.issueTitle}>{issue.title}</span>
                                <span className={s.issueMeta}>{ISSUES_LABEL(issue.count, issue.pages)}</span>
                                <Chevron open={issueOpen} />
                              </button>
                              {issueOpen ? (
                                <div id={issueBody}>
                                  <IssueView issue={issue} agent={agent.name} onOpen={(spot) => openSpot(spot, agent.name)} />
                                </div>
                              ) : null}
                            </li>
                          );
                        })}
                        {agent.passing.length && !query ? (
                          <li className={s.issue} data-severity="pass">
                            <button
                              type="button"
                              className={s.issueRow}
                              aria-expanded={openPassing.has(agent.id)}
                              onClick={() => toggle(openPassing, agent.id, setOpenPassing)}
                            >
                              <span className={s.severity}>
                                <Triangle />
                              </span>
                              <span className={s.passingTitle}>{PASSING_LABEL(agent.passing.length)}</span>
                              <span />
                              <Chevron open={openPassing.has(agent.id)} />
                            </button>
                            {openPassing.has(agent.id) ? (
                              <ul className={s.passingList}>
                                {agent.passing.map((check) => (
                                  <li key={check}>{check}</li>
                                ))}
                              </ul>
                            ) : null}
                          </li>
                        ) : null}
                      </ul>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  } catch {
    return null;
  }
}
