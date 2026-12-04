import type { CSSProperties } from "react";
import styles from "./HeroArtifact.module.css";
import {
  BUSYWORK_PINS,
  HANDOFF_APPROVED_AT,
  SAMPLE_CLIENT,
  SAMPLE_CLIENT_PERSON,
  SAMPLE_SITE,
  type SamplePin,
} from "./content";

/**
 * Hero visual for /new-home-stack-4-dec: one client page on its way to
 * sign-off, told as a short loop. Agents drop pins on the page and each one
 * joins the list on the right. A person on the team adds a note of their own.
 * The broken link comes back fixed. Then the client stamps the page
 * "Approved", with a name and a time.
 *
 * CSS only, so it renders on the server, like the other homepage hero
 * artifacts (HeroWatchArtifact, HeroAgentsArtifact). Every animated element's
 * base style is its end state, so with reduced motion the finished,
 * approved page shows. Authored at a fixed 1120x460 stage that steps down with
 * container queries, and stacks on phones.
 */

/** The first three agent pins: the link, the images, the typo. */
const AGENT_PINS: readonly SamplePin[] = BUSYWORK_PINS.filter((pin) => pin.by === "agent").slice(0, 3);
/** The team's note: the copywriter's. */
const TEAM_PIN: SamplePin | undefined = BUSYWORK_PINS.find((pin) => pin.by === "team");
/** Agent pins first, then the team's note: the order they land in. */
const PINS: readonly SamplePin[] = TEAM_PIN ? [...AGENT_PINS, TEAM_PIN] : AGENT_PINS;

/**
 * Where each pin sits on the sample page, in PINS order: the button (a
 * broken link), the image cards (no alt text), the body copy (a typo), the
 * headline (the copywriter's note).
 */
const PIN_CLASS: readonly string[] = [styles.pinButton, styles.pinCards, styles.pinCopy, styles.pinHeadline];

function CheckGlyph({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** Which color a pin takes: agent or team, handed to CSS as a property. */
function byStyle(pin: SamplePin): CSSProperties {
  return { "--tone": pin.by === "team" ? "var(--team)" : "var(--agent)" } as CSSProperties;
}

/** The accessible summary of the loop, built from the same copy it shows. */
function describe(): string {
  try {
    const found = AGENT_PINS.map((pin) => `${pin.who}, ${pin.text}`).join("; ");
    const note = TEAM_PIN ? ` ${TEAM_PIN.who}: ${TEAM_PIN.text}.` : "";
    return `A page of ${SAMPLE_SITE}. Agents pin issues: ${found}.${note} The first issue is fixed. ${SAMPLE_CLIENT_PERSON} approves the page.`;
  } catch {
    return `A page of ${SAMPLE_SITE}, reviewed and approved.`;
  }
}

export default function HeroArtifact() {
  return (
    <div className={styles.root}>
      <div className={styles.frame} role="img" aria-label={describe()}>
        <div className={styles.stage} aria-hidden="true">
          {/* The client's page, with the pins, the note and the stamp. */}
          <div className={styles.browser}>
            <div className={styles.chrome}>
              <span className={styles.lights}>
                <i />
                <i />
                <i />
              </span>
              <span className={styles.url}>{SAMPLE_SITE}</span>
            </div>
            <div className={styles.page}>
              <span className={styles.nav}>
                <b>{SAMPLE_CLIENT}</b>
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
              <span className={styles.button}>
                <i />
              </span>
              <span className={styles.image} />
              <span className={styles.cards}>
                {[0, 1, 2].map((card) => (
                  <span key={card} className={styles.card}>
                    <span className={styles.cardImage} />
                    <i />
                    <i />
                  </span>
                ))}
              </span>

              {PINS.map((pin, index) => (
                <span
                  key={pin.who}
                  className={`${styles.pin} ${PIN_CLASS[index] ?? ""} ${styles[`pin${index + 1}`]}`}
                  style={byStyle(pin)}
                >
                  {index + 1}
                </span>
              ))}

              {/* The first pin, fixed: a green tick over it. */}
              <span className={`${styles.pin} ${styles.pinButton} ${styles.pinFixed}`}>
                <CheckGlyph size={11} />
              </span>

              {/* The team's note, as a comment on the page. */}
              {TEAM_PIN ? (
                <span className={styles.note} style={byStyle(TEAM_PIN)}>
                  <b>{TEAM_PIN.who}</b>
                  {TEAM_PIN.text}
                </span>
              ) : null}

              {/* The client's sign-off. */}
              <span className={styles.stamp}>
                <b>Approved</b>
                <span>{SAMPLE_CLIENT_PERSON}</span>
              </span>
            </div>
          </div>

          {/* The same pins as a list, then the sign-off. */}
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <b>{SAMPLE_SITE}</b>
              <span className={styles.legend}>
                <span className={styles.legendItem} style={{ "--tone": "var(--agent)" } as CSSProperties}>
                  Agent
                </span>
                <span className={styles.legendItem} style={{ "--tone": "var(--team)" } as CSSProperties}>
                  Your team
                </span>
              </span>
            </div>
            <ul className={styles.list}>
              {PINS.map((pin, index) => (
                <li key={pin.who} className={`${styles.row} ${styles[`row${index + 1}`]}`} style={byStyle(pin)}>
                  <span className={styles.rowDot}>{index + 1}</span>
                  <span className={styles.rowText}>
                    <b>{pin.text}</b>
                    <span>{pin.who}</span>
                  </span>
                  {index === 0 ? (
                    <span className={styles.fixed}>
                      <CheckGlyph />
                      Fixed
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
            <div className={styles.approval}>
              <span className={styles.approvalIcon}>
                <CheckGlyph size={14} />
              </span>
              <span className={styles.approvalText}>
                <b>Approved by {SAMPLE_CLIENT_PERSON}</b>
                <span>{HANDOFF_APPROVED_AT}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
