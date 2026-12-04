"use client";

import styles from "@/components/home-new-2026/Sections.module.css";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import own from "./AtHandoffSection.module.css";
import {
  HANDOFF_APPROVED_AT,
  HANDOFF_CLIENT_COMMENT,
  HANDOFF_EYEBROW,
  HANDOFF_HEADING,
  HANDOFF_POINTS,
  HANDOFF_SUB,
  SAMPLE_AGENCY,
  SAMPLE_CLIENT_PERSON,
} from "./content";

/*
 * 04 / At handoff. On the left, the client's phone open on the review link
 * the agency sent; on the right, the copy and what the client does not need.
 * It sits the other way round from section 3, so the two alternate.
 *
 * Timing runs in CSS, paused on its first frame until the reader reaches the
 * picture. Each animated part has its END state as the base style, so
 * reduced motion (which turns the animations off) shows the approved page.
 */

/** The review link the agency sends, built from the agency's name. */
const REVIEW_LINK = (() => {
  try {
    return `review.${SAMPLE_AGENCY.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`;
  } catch {
    return "";
  }
})();

/** The client's initials, for the comment pin. */
const CLIENT_INITIALS = (() => {
  try {
    return SAMPLE_CLIENT_PERSON.split(/\s+/)
      .map((part) => part.slice(0, 1))
      .join("")
      .slice(0, 2)
      .toUpperCase();
  } catch {
    return "";
  }
})();

function Tick() {
  return (
    <span className={styles.tick} aria-hidden="true">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}

/**
 * The picture: a phone open on the agency's review link, showing the client
 * page as grey lines. The client's comment pops up pinned to the page's
 * button, the Approve button is pressed, and the approval is saved with the
 * client's name and the time. The button is drawn, not real; the comment and
 * the approval record are real text.
 */
function PhonePicture() {
  const { ref, inView } = useInView<HTMLDivElement>({ once: true, threshold: 0.4 });

  return (
    <div ref={ref} className={`${own.picture} ${inView ? "" : own.idle}`}>
      <div className={own.phone}>
        <span className={own.notch} aria-hidden="true" />
        <div className={own.addressBar}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span>{REVIEW_LINK}</span>
        </div>

        <div className={own.page}>
          <span className={own.headline} aria-hidden="true" />
          <span className={own.headlineShort} aria-hidden="true" />
          <span className={own.line} aria-hidden="true" />
          <span className={own.lineShort} aria-hidden="true" />
          <div className={own.anchor}>
            <span className={own.pageButton} aria-hidden="true" />
            <span className={own.pin} aria-hidden="true">
              {CLIENT_INITIALS}
            </span>
            <p className={own.comment}>
              <b>{SAMPLE_CLIENT_PERSON}</b>
              <span>{HANDOFF_CLIENT_COMMENT}</span>
            </p>
          </div>
          <span className={own.image} aria-hidden="true" />
          <span className={own.line} aria-hidden="true" />
          <span className={own.lineShort} aria-hidden="true" />
        </div>

        <div className={own.footer}>
          <span className={own.approve} aria-hidden="true">
            <span className={own.approveIdle}>Approve</span>
            <span className={own.approveDone}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              Approved
            </span>
          </span>
          <p className={own.record}>
            Approved by {SAMPLE_CLIENT_PERSON} · {HANDOFF_APPROVED_AT}
          </p>
        </div>
      </div>
    </div>
  );
}

/** 04 / At handoff: the client signs off from one link. */
export default function AtHandoffSection() {
  return (
    <section className={styles.section} id="at-handoff">
      <div className={`${styles.inner} ${own.grid}`}>
        <PhonePicture />
        <div className={own.copy}>
          <div className={styles.eyebrow}>{HANDOFF_EYEBROW}</div>
          <h2 className={styles.h2}>{HANDOFF_HEADING}</h2>
          <p className={styles.sub}>{HANDOFF_SUB}</p>
          <ul className={styles.checkList}>
            {HANDOFF_POINTS.map((point) => (
              <li key={point}>
                <Tick />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
