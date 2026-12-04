"use client";

import styles from "@/components/home-new-2026/Sections.module.css";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import own from "./AtHandoffSection.module.css";
import { StackCard, StackGrid, StackHeader } from "./StackLayout";
import {
  HANDOFF_APPROVED_AT,
  HANDOFF_CARDS,
  HANDOFF_CLIENT_COMMENT,
  HANDOFF_EYEBROW,
  HANDOFF_HEADER_SUB,
  HANDOFF_HEADING,
  SAMPLE_AGENCY,
  SAMPLE_CLIENT_PERSON,
  SAMPLE_SITE,
} from "./content";

/*
 * 04 / At handoff. A centered header, then two cards: the client's phone
 * open on the review link with a comment pinned to the page, and the
 * client's approvals, the newest one pressed and saved as the reader
 * arrives.
 *
 * Timing runs in CSS, each picture paused on its first frame until the
 * reader reaches it. Each animated part has its END state as the base style,
 * so reduced motion (which turns the animations off) shows the finished
 * picture.
 */

/** The review link the agency sends, built from the agency's name. */
const REVIEW_LINK = (() => {
  try {
    return `review.${SAMPLE_AGENCY.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`;
  } catch {
    return "";
  }
})();

/** The client's initials, for the comment pin and the approvals. */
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

/** Pages the client approved earlier, under the one approved on screen. */
const EARLIER_APPROVALS: readonly { page: string; at: string }[] = [
  { page: "Services", at: "13 Oct, 10:40 am" },
  { page: "Contact", at: "12 Oct, 3:05 pm" },
];

function TickGlyph({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** A picture that waits on its first frame until the reader reaches it. */
function usePicture(extra = "") {
  const { ref, inView } = useInView<HTMLDivElement>({ once: true, threshold: 0.4 });
  return { ref, className: [own.picture, extra, inView ? "" : own.idle].filter(Boolean).join(" ") };
}

/**
 * The client's phone, open on the agency's review link and showing the
 * client page as grey lines. The client's comment pops up pinned to the
 * page's button. The phone runs off the bottom of the card.
 */
function PhonePicture() {
  const { ref, className } = usePicture(own.phonePicture);

  return (
    <div ref={ref} className={className}>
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
        </div>
      </div>
    </div>
  );
}

/**
 * The client's approvals on the sample site. The top page's Approve button
 * is pressed, turns into Approved, and the record with the client's name and
 * the time is written under it. The button is drawn, not real; the record is
 * real text.
 */
function RecordPicture() {
  const { ref, className } = usePicture();

  return (
    <div ref={ref} className={className}>
      <div className={own.panel}>
        <div className={own.panelHead}>
          <b>Approvals</b>
          <span className={own.site}>{SAMPLE_SITE}</span>
        </div>
        <ul className={own.approvals}>
          <li className={`${own.approval} ${own.approvalNew}`}>
            <span className={own.avatar} aria-hidden="true">
              {CLIENT_INITIALS}
            </span>
            <span className={own.approvalText}>
              <b>Home</b>
              <span className={own.record}>
                Approved by {SAMPLE_CLIENT_PERSON} · {HANDOFF_APPROVED_AT}
              </span>
            </span>
            <span className={own.approve} aria-hidden="true">
              <span className={own.approveIdle}>Approve</span>
              <span className={own.approveDone}>
                <TickGlyph />
                Approved
              </span>
            </span>
          </li>
          {EARLIER_APPROVALS.map((approval) => (
            <li key={approval.page} className={own.approval}>
              <span className={own.avatar} aria-hidden="true">
                {CLIENT_INITIALS}
              </span>
              <span className={own.approvalText}>
                <b>{approval.page}</b>
                <span>
                  Approved by {SAMPLE_CLIENT_PERSON} · {approval.at}
                </span>
              </span>
              <span className={own.approvedPill} aria-hidden="true">
                <TickGlyph />
                Approved
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** 04 / At handoff: the client signs off from one link. */
export default function AtHandoffSection() {
  return (
    <section className={styles.section} id="at-handoff" aria-labelledby="at-handoff-heading">
      <div className={styles.inner}>
        <StackHeader id="at-handoff-heading" eyebrow={HANDOFF_EYEBROW} heading={HANDOFF_HEADING} sub={HANDOFF_HEADER_SUB} />
        <StackGrid>
          <StackCard title={HANDOFF_CARDS.comment.title} text={HANDOFF_CARDS.comment.text}>
            <PhonePicture />
          </StackCard>
          <StackCard title={HANDOFF_CARDS.record.title} text={HANDOFF_CARDS.record.text}>
            <RecordPicture />
          </StackCard>
        </StackGrid>
      </div>
    </section>
  );
}
