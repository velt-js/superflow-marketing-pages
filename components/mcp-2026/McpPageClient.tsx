"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  CLIENT_SETUP_OPTIONS,
  FLAGSHIP_USE_CASES,
  FREE_TOOLS_CALLOUT,
  GUARDRAILS,
  HERO_COPY,
  HERO_SESSION_TABS,
  MCP_DOCS_HREF,
  MCP_FAQ_ITEMS,
  PLAN_AVAILABILITY,
  PLAYBOOKS,
  PLAYBOOKS_EXTRAS_NOTE,
  PRICING_HREF,
  TOOL_CATEGORIES,
  TRANSPORT_META,
  type ClientSetupTabId,
  type HeroSessionTab,
  type McpToolCategory,
  type SessionTraceLine,
} from "./content";
import styles from "./McpPage.module.css";

function CopyIcon() {
  return (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={
        open
          ? `${styles.faqChevron} ${styles.faqChevronOpen}`
          : styles.faqChevron
      }
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function traceLabelClass(kind: SessionTraceLine["kind"]): string {
  if (kind === "tool") return `${styles.termLabel} ${styles.termLabelTool}`;
  if (kind === "finding") return `${styles.termLabel} ${styles.termLabelFinding}`;
  if (kind === "ok") return `${styles.termLabel} ${styles.termLabelOk}`;
  return `${styles.termLabel} ${styles.termLabelResult}`;
}

export default function McpPageClient() {
  const [activeSessionId, setActiveSessionId] =
    useState<HeroSessionTab["id"]>("triage");
  const [activeClientId, setActiveClientId] =
    useState<ClientSetupTabId>("claude-code");
  const [activeToolCategoryId, setActiveToolCategoryId] =
    useState<McpToolCategory["id"]>("checks");
  const [openFaqIndices, setOpenFaqIndices] = useState<Set<number>>(
    () => new Set(),
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyTimerRef = useRef<number | null>(null);
  const baseId = useId();

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  function handleCopy(key: string, text: string) {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(text).catch(() => {});
      }
      setCopiedKey(key);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Clipboard access can fail in restricted contexts.
    }
  }

  function handleTryWithoutAccount() {
    setActiveClientId("try-no-account");
  }

  function toggleFaq(index: number) {
    setOpenFaqIndices((previous) => {
      const next = new Set(previous);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  try {
    const activeSession =
      HERO_SESSION_TABS.find((tab) => tab.id === activeSessionId) ??
      HERO_SESSION_TABS[0];
    const activeClient =
      CLIENT_SETUP_OPTIONS.find((option) => option.id === activeClientId) ??
      CLIENT_SETUP_OPTIONS[0];
    const activeToolCategory =
      TOOL_CATEGORIES.find((category) => category.id === activeToolCategoryId) ??
      TOOL_CATEGORIES[0];

    return (
      <div className={styles.page}>
        {/* 1. Hero + Interactive Terminal + Client Strip */}
        <section
          className={styles.heroBand}
          data-section="mcp-hero"
          aria-labelledby={`${baseId}-hero-title`}
        >
          <div className={styles.dotGrid} aria-hidden="true" />
          <div className={styles.dotFade} aria-hidden="true" />

          <div className={styles.heroInner}>
            <div className={styles.heroGrid}>
              <div className={styles.heroLeft}>
                <span className={styles.eyebrowPill}>
                  <span className={styles.eyebrowDot} aria-hidden="true" />
                  {HERO_COPY.eyebrow}
                </span>

                <h1 id={`${baseId}-hero-title`} className={styles.heroTitle}>
                  {HERO_COPY.headline}
                </h1>

                <p className={styles.heroSubhead}>{HERO_COPY.subhead}</p>

                <div className={styles.heroActions}>
                  <a
                    href={HERO_COPY.primaryCta.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.btnPrimary}
                  >
                    {HERO_COPY.primaryCta.label}
                  </a>
                  <a
                    href={HERO_COPY.secondaryCta.href}
                    className={styles.btnSecondary}
                  >
                    {HERO_COPY.secondaryCta.label}
                  </a>
                  <a
                    href={HERO_COPY.tertiaryCta.href}
                    onClick={handleTryWithoutAccount}
                    className={styles.btnGhost}
                  >
                    {HERO_COPY.tertiaryCta.label}
                  </a>
                </div>
              </div>

              <div className={styles.heroRight}>
                <div className={styles.terminalCard}>
                  <div className={styles.terminalTop}>
                    <div className={styles.terminalDots}>
                      <span className={styles.termDot} aria-hidden="true" />
                      <span className={styles.termDot} aria-hidden="true" />
                      <span className={styles.termDot} aria-hidden="true" />
                      <span className={styles.terminalMeta}>
                        {activeSession.clientLabel}
                      </span>
                    </div>

                    <div
                      className={styles.terminalTabs}
                      role="tablist"
                      aria-label="Live MCP session examples"
                    >
                      {HERO_SESSION_TABS.map((tab) => {
                        const isSelected = tab.id === activeSession.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            id={`${baseId}-session-tab-${tab.id}`}
                            aria-selected={isSelected}
                            aria-controls={`${baseId}-session-panel`}
                            className={
                              isSelected
                                ? `${styles.terminalTab} ${styles.terminalTabActive}`
                                : styles.terminalTab
                            }
                            onClick={() => setActiveSessionId(tab.id)}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    id={`${baseId}-session-panel`}
                    role="tabpanel"
                    aria-labelledby={`${baseId}-session-tab-${activeSession.id}`}
                    className={styles.terminalBody}
                  >
                    <div>
                      <div className={styles.termPromptRow}>
                        <span className={styles.termPromptCaret} aria-hidden="true">
                          &gt;
                        </span>
                        <span>{activeSession.prompt}</span>
                      </div>

                      <ul className={styles.termLines}>
                        {activeSession.lines.map((line) => (
                          <li
                            key={`${activeSession.id}-${line.label}-${line.detail}`}
                            className={styles.termLine}
                          >
                            <span className={traceLabelClass(line.kind)}>
                              {line.label}
                            </span>
                            <span className={styles.termDetail}>
                              {line.detail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.termFooter}>
                      <span>{activeSession.footerNote}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.clientStrip}>
              <p className={styles.clientStripLabel}>{HERO_COPY.clientsLabel}</p>
              <ul className={styles.clientList}>
                {HERO_COPY.clients.map((client) => (
                  <li key={client} className={styles.clientChip}>
                    {client}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Six Core Use Cases (3x2 grid) */}
        <section
          id="use-cases"
          className={styles.band}
          data-section="mcp-use-cases"
          aria-labelledby={`${baseId}-use-cases-heading`}
        >
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>WHAT YOU CAN DO</p>
              <h2
                id={`${baseId}-use-cases-heading`}
                className={styles.sectionHeading}
              >
                Six workflows directly in your editor.
              </h2>
            </div>

            <div className={styles.useCaseGrid}>
              {FLAGSHIP_USE_CASES.map((item) => {
                const promptCopyKey = `usecase-${item.id}`;
                const isCopied = copiedKey === promptCopyKey;
                return (
                  <article key={item.id} className={styles.useCaseCard}>
                    <div>
                      <div className={styles.useCaseTop}>
                        <span className={styles.useCaseNum}>{item.number}</span>
                        <code className={styles.useCaseTag}>{item.tag}</code>
                      </div>

                      <h3 className={styles.useCaseTitle}>{item.title}</h3>
                      <p className={styles.useCaseDesc}>{item.description}</p>
                    </div>

                    <div className={styles.promptBar}>
                      <p className={styles.promptText}>&ldquo;{item.prompt}&rdquo;</p>
                      <button
                        type="button"
                        aria-label={`Copy example prompt for ${item.title}`}
                        className={
                          isCopied
                            ? `${styles.copyBtnLight} ${styles.copyBtnLightCopied}`
                            : styles.copyBtnLight
                        }
                        onClick={() => handleCopy(promptCopyKey, item.prompt)}
                      >
                        <CopyIcon />
                        <span>{isCopied ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Connect in 30 Seconds */}
        <section
          id="try-mcp"
          className={styles.bandAlt}
          data-section="mcp-connect"
          aria-labelledby={`${baseId}-connect-heading`}
        >
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>SETUP</p>
              <h2 id={`${baseId}-connect-heading`} className={styles.sectionHeading}>
                Connect in 30 seconds.
              </h2>
              <p className={styles.sectionSubhead}>
                Hosted OAuth 2.1 for zero install, local npx bridge for desktop
                editors, or a no-account sandbox.
              </p>
            </div>

            <div className={styles.setupShell}>
              <div
                className={styles.tabBar}
                role="tablist"
                aria-label="MCP client setup instructions"
              >
                {CLIENT_SETUP_OPTIONS.map((option) => {
                  const isSelected = option.id === activeClient.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="tab"
                      id={`${baseId}-client-tab-${option.id}`}
                      aria-selected={isSelected}
                      aria-controls={`${baseId}-client-panel`}
                      className={
                        isSelected
                          ? `${styles.tabButton} ${styles.tabButtonActive}`
                          : styles.tabButton
                      }
                      onClick={() => setActiveClientId(option.id)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              <div
                id={`${baseId}-client-panel`}
                role="tabpanel"
                aria-labelledby={`${baseId}-client-tab-${activeClient.id}`}
                className={styles.setupPanel}
              >
                <div className={styles.setupPanelHead}>
                  <span className={styles.setupContext}>
                    {activeClient.fileOrContext}
                  </span>
                  <span
                    className={
                      activeClient.id === "try-no-account"
                        ? styles.badgeGreen
                        : styles.badgeBlue
                    }
                  >
                    {activeClient.transportBadge}
                  </span>
                </div>

                <div className={styles.codeBox}>
                  <pre className={styles.codePre}>
                    <code>{activeClient.code}</code>
                  </pre>
                  <button
                    type="button"
                    className={
                      copiedKey === `primary-${activeClient.id}`
                        ? `${styles.copyBtn} ${styles.copyBtnCopied}`
                        : styles.copyBtn
                    }
                    onClick={() =>
                      handleCopy(`primary-${activeClient.id}`, activeClient.code)
                    }
                  >
                    <CopyIcon />
                    <span>
                      {copiedKey === `primary-${activeClient.id}`
                        ? "Copied"
                        : "Copy"}
                    </span>
                  </button>
                </div>

                <p className={styles.setupNote}>{activeClient.note}</p>

                <div className={styles.endpointRow}>
                  {TRANSPORT_META.map((item) => (
                    <div key={item.label} className={styles.endpointItem}>
                      <span className={styles.endpointLabel}>{item.label}</span>
                      <code className={styles.endpointCode}>{item.value}</code>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Built-in Playbooks + 104 Tools Explorer */}
        <section
          id="tools"
          className={styles.band}
          data-section="mcp-tools"
          aria-labelledby={`${baseId}-tools-heading`}
        >
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>PLAYBOOKS &amp; TOOLS</p>
              <h2 id={`${baseId}-tools-heading`} className={styles.sectionHeading}>
                4 slash playbooks. 104 tools.
              </h2>
              <p className={styles.sectionSubhead}>
                Run multi-step loops with one command, or call individual tools
                across 6 areas.
              </p>
            </div>

            <div id="playbooks" className={styles.playbookStrip}>
              {PLAYBOOKS.map((playbook) => (
                <article key={playbook.command} className={styles.playbookCard}>
                  <div className={styles.playbookHeader}>
                    <code className={styles.playbookCmd}>
                      {playbook.command}
                    </code>
                    <span className={styles.badgeBlue}>{playbook.badge}</span>
                  </div>
                  <p className={styles.playbookDesc}>{playbook.description}</p>
                </article>
              ))}
            </div>

            <div className={styles.toolsShell}>
              <div
                className={styles.tabBar}
                role="tablist"
                aria-label="MCP tool categories"
              >
                {TOOL_CATEGORIES.map((category) => {
                  const isSelected = category.id === activeToolCategory.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      id={`${baseId}-tools-tab-${category.id}`}
                      aria-selected={isSelected}
                      aria-controls={`${baseId}-tools-panel`}
                      className={
                        isSelected
                          ? `${styles.tabButton} ${styles.tabButtonActive}`
                          : styles.tabButton
                      }
                      onClick={() => setActiveToolCategoryId(category.id)}
                    >
                      {category.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div
                id={`${baseId}-tools-panel`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tools-tab-${activeToolCategory.id}`}
                className={styles.toolsPanel}
              >
                <ul className={styles.toolsGrid}>
                  {activeToolCategory.tools.map((tool) => (
                    <li key={tool.name} className={styles.toolCard}>
                      <div className={styles.toolCardTop}>
                        <code className={styles.toolName}>{tool.name}</code>
                        <span
                          className={
                            tool.mode === "read"
                              ? styles.modeRead
                              : styles.modeWrite
                          }
                        >
                          {tool.mode}
                        </span>
                      </div>
                      <p className={styles.toolSummary}>{tool.summary}</p>
                    </li>
                  ))}
                </ul>

                <div className={styles.toolsPanelFoot}>
                  <span>{PLAYBOOKS_EXTRAS_NOTE}</span>
                  <a href={MCP_DOCS_HREF} className={styles.inlineLink}>
                    View all 104 tools in docs
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Security Guardrails & Plan Availability */}
        <section
          id="security"
          className={styles.bandAlt}
          data-section="mcp-security"
          aria-labelledby={`${baseId}-security-heading`}
        >
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionEyebrow}>SECURITY &amp; PLANS</p>
              <h2
                id={`${baseId}-security-heading`}
                className={styles.sectionHeading}
              >
                Safe defaults for live client sites.
              </h2>
            </div>

            <div className={styles.guardrailGrid}>
              {GUARDRAILS.map((item) => (
                <article key={item.id} className={styles.guardrailCard}>
                  <span className={styles.badgeNeutral}>{item.badge}</span>
                  <h3 className={styles.guardrailTitle}>{item.title}</h3>
                  <p className={styles.guardrailDesc}>{item.description}</p>
                </article>
              ))}
            </div>

            <div className={styles.planBanner}>
              <div className={styles.planBannerTop}>
                <h3 className={styles.planBannerTitle}>
                  {PLAN_AVAILABILITY.heading}
                </h3>
                <Link href={PRICING_HREF} className={styles.inlineLink}>
                  Compare all plans
                </Link>
              </div>

              <div className={styles.planGrid}>
                <div className={styles.planCol}>
                  <div className={styles.planColHead}>
                    <span className={styles.planName}>
                      {PLAN_AVAILABILITY.starter.plan}
                    </span>
                    <span className={styles.badgeGreen}>
                      {PLAN_AVAILABILITY.starter.access}
                    </span>
                  </div>
                  <div className={styles.planPrice}>
                    {PLAN_AVAILABILITY.starter.price}
                  </div>
                  <p className={styles.planDetail}>
                    {PLAN_AVAILABILITY.starter.detail}
                  </p>
                </div>

                <div className={`${styles.planCol} ${styles.planColPaid}`}>
                  <div className={styles.planColHead}>
                    <span className={styles.planName}>
                      {PLAN_AVAILABILITY.paid.plan}
                    </span>
                    <span className={styles.badgeBlue}>
                      {PLAN_AVAILABILITY.paid.access}
                    </span>
                  </div>
                  <div className={styles.planPrice}>
                    {PLAN_AVAILABILITY.paid.price}
                  </div>
                  <p className={styles.planDetail}>
                    {PLAN_AVAILABILITY.paid.detail}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Compact FAQ + Free Tools Cross-link */}
        <section
          id="faq"
          className={styles.band}
          data-section="mcp-faq"
          aria-labelledby={`${baseId}-faq-heading`}
        >
          <div className={styles.container}>
            <div className={styles.faqWrap}>
              <div className={styles.sectionHeaderCenter}>
                <p className={styles.sectionEyebrow}>QUESTIONS</p>
                <h2 id={`${baseId}-faq-heading`} className={styles.sectionHeading}>
                  MCP FAQ
                </h2>
              </div>

              <div className={styles.faqList}>
                {MCP_FAQ_ITEMS.map((item, index) => {
                  const isOpen = openFaqIndices.has(index);
                  const buttonId = `${baseId}-faq-btn-${index}`;
                  const panelId = `${baseId}-faq-panel-${index}`;

                  return (
                    <div key={item.question} className={styles.faqItem}>
                      <h3 className={styles.faqQuestionHeading}>
                        <button
                          type="button"
                          id={buttonId}
                          className={styles.faqTrigger}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleFaq(index)}
                        >
                          <span>{item.question}</span>
                          <ChevronIcon open={isOpen} />
                        </button>
                      </h3>
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        hidden={!isOpen}
                        className={styles.faqAnswer}
                      >
                        {item.answer}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={styles.freeToolsCard}>
                <div>
                  <h3 className={styles.freeToolsTitle}>
                    {FREE_TOOLS_CALLOUT.heading}
                  </h3>
                  <p className={styles.freeToolsBody}>
                    {FREE_TOOLS_CALLOUT.body}
                  </p>
                </div>
                <Link
                  href={FREE_TOOLS_CALLOUT.ctaHref}
                  className={styles.btnSecondary}
                >
                  {FREE_TOOLS_CALLOUT.ctaLabel}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  } catch {
    return null;
  }
}
