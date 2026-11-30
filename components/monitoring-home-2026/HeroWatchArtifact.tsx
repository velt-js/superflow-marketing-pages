import type { CSSProperties } from "react";
import styles from "./HeroWatchArtifact.module.css";
import {
  AREA_COLORS,
  HERO_ALERT_CHANNEL,
  HERO_ISSUES,
  HERO_PAGES_CHECKED,
  HERO_SITE,
  type FeedTone,
} from "./content";

/**
 * Hero visual for /monitoring-home-page: one check of one client site, told
 * as a short loop. The site is up. A scan line moves down the page and stops
 * on each issue it finds; each one joins the list on the right. Then the list
 * goes to Slack and one issue comes back fixed. Then it starts again.
 *
 * CSS only, so it renders on the server. Every animated element's base style
 * is its end state, so with reduced motion the finished picture shows.
 * Authored at a fixed 1120x460 stage that steps down with container queries.
 */

/** Where each issue sits on the sample page, in HERO_ISSUES order. */
const MARK_CLASS: readonly string[] = [styles.markPromo, styles.markButton, styles.markPrivacy, styles.markCookie];

function CheckGlyph({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** The issue's color, handed to CSS as a custom property. */
function toneStyle(tone: FeedTone): CSSProperties {
  return { "--tone": AREA_COLORS[tone] } as CSSProperties;
}

export default function HeroWatchArtifact() {
  const fixedIndex = HERO_ISSUES.findIndex((issue) => issue.fixed);

  return (
    <div className={styles.root}>
      <div
        className={styles.frame}
        role="img"
        aria-label={`Superflow checking ${HERO_SITE}. The site is up, but the check finds ${HERO_ISSUES.length} issues: ${HERO_ISSUES.map((issue) => `${issue.kind}, ${issue.issue}`).join("; ")}. They go to Slack, and one comes back fixed.`}
      >
        <div className={styles.stage} aria-hidden="true">
          {/* The client's site, with the scan line and the issues it finds. */}
          <div className={styles.browser}>
            <div className={styles.chrome}>
              <span className={styles.url}>{HERO_SITE}</span>
              <span className={styles.up}>
                <span className={styles.upDot} />
                Up
              </span>
            </div>
            <div className={styles.page}>
              <span className={styles.promo}>Summer sale ends Aug 31. Book now.</span>
              <span className={styles.nav}>
                <b>Harbor Law</b>
                <span className={styles.navLinks}>
                  <i />
                  <i />
                  <i />
                </span>
              </span>
              <span className={styles.headline} />
              <span className={styles.headlineShort} />
              <span className={styles.copyLine} />
              <span className={styles.copyLineShort} />
              <span className={styles.button}>Book a consult</span>
              <span className={styles.image} />
              <span className={styles.footer}>
                <span>Privacy policy</span>
                <span>Terms</span>
                <span>Contact</span>
              </span>

              {HERO_ISSUES.map((issue, index) => (
                <span
                  key={issue.issue}
                  className={`${styles.mark} ${MARK_CLASS[index]} ${styles[`mark${index + 1}`]}`}
                  style={toneStyle(issue.tone)}
                >
                  <span className={styles.pin} />
                  {index === MARK_CLASS.length - 1 ? <span className={styles.missing}>No cookie banner</span> : null}
                </span>
              ))}
              {fixedIndex >= 0 ? (
                <span className={`${styles.mark} ${MARK_CLASS[fixedIndex]} ${styles.markFixed}`}>
                  <span className={styles.pin}>
                    <CheckGlyph size={8} />
                  </span>
                </span>
              ) : null}

              <span className={styles.scan} />
            </div>
          </div>

          {/* What the check found, as a short list. */}
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <span className={styles.checking}>
                <span className={styles.spinner} />
                Checking {HERO_PAGES_CHECKED} pages
              </span>
              <span className={styles.found}>{HERO_ISSUES.length} issues found</span>
            </div>
            <ul className={styles.list}>
              {HERO_ISSUES.map((issue, index) => (
                <li key={issue.issue} className={`${styles.row} ${styles[`row${index + 1}`]}`} style={toneStyle(issue.tone)}>
                  <span className={styles.dot} />
                  <span className={styles.rowText}>
                    <b>{issue.issue}</b>
                    <span>{issue.kind}</span>
                  </span>
                  {issue.fixed ? (
                    <span className={styles.fixed}>
                      <CheckGlyph />
                      Fixed
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
            <div className={styles.toast}>
              <span className={styles.toastIcon}>#</span>
              <span className={styles.toastText}>
                <b>Sent to {HERO_ALERT_CHANNEL}</b>
                <span>Each issue with a screenshot</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
