"use client";

import type { CSSProperties } from "react";
import s from "./UptimeCompare.module.css";
import { AREA_COLORS, SAME_SITE_FINDINGS, UPTIME_ROWS, type FeedTone } from "./content";
import { useInView } from "./useInView";

/*
 * "Uptime tools miss what is on the page", side by side: the same page twice.
 * On the left, what an uptime monitor reports: a green 200 OK. On the right,
 * what Superflow finds: a scan line moves down the page and pins each issue
 * as it reaches it, on a loop. The loop starts when the section is on screen.
 *
 * Each page is a fixed 560x460 stage scaled with container queries, so the
 * pins stay on their spots at every width.
 */

const SITE = "brightsmile.com";

/** Where each kind of issue sits on the sample page, and when the scan reaches it. */
const SPOT: Partial<Record<FeedTone, { spot: string; callout: string; step: string }>> = {
  content: { spot: s.spotPromo, callout: s.calloutPromo, step: s.step1 },
  ux: { spot: s.spotForm, callout: s.calloutForm, step: s.step2 },
  legal: { spot: s.spotTerms, callout: s.calloutTerms, step: s.step3 },
  compliance: { spot: s.spotCookie, callout: s.calloutCookie, step: s.step4 },
};

function Check({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** The sample client page, without any verdict on it. */
function SamplePage() {
  return (
    <>
      <span className={s.promo}>Summer offer ends Aug 31. Book now.</span>
      <span className={s.nav}>
        <b>Bright Smile Dental</b>
        <span className={s.navLinks}>
          <i />
          <i />
        </span>
      </span>
      <span className={s.headline} />
      <span className={s.headlineShort} />
      <span className={s.line} />
      <span className={s.lineShort} />
      <span className={s.button}>Book a visit</span>
      <span className={s.form}>
        <b>Contact us</b>
        <i />
        <i />
        <i />
        <span className={s.formSend}>Send</span>
      </span>
      <span className={s.footer}>
        <span>Privacy</span>
        <span>Terms</span>
        <span>Contact</span>
      </span>
    </>
  );
}

export default function UptimeCompare() {
  const { ref, inView, reducedMotion } = useInView();
  const live = inView && !reducedMotion;

  return (
    <div ref={ref} className={`${s.root} ${live ? s.live : ""}`}>
      {/* What an uptime monitor sees. */}
      <figure className={s.side}>
        <figcaption className={s.sideLabel}>What an uptime monitor sees</figcaption>
        <div className={s.frame}>
          <div
            className={s.stage}
            role="img"
            aria-label={`An uptime monitor's view of ${SITE}: ${UPTIME_ROWS.map((row) => `${row.label} ${row.value}`).join(", ")}. All good.`}
          >
            <div className={s.chrome} aria-hidden="true">
              <span className={s.url}>{SITE}</span>
              <span className={s.verdictUp}>
                <span className={s.upDot} />
                All good
              </span>
            </div>
            <div className={`${s.page} ${s.pageQuiet}`} aria-hidden="true">
              <SamplePage />
              <span className={s.stamp}>
                <span className={s.stampIcon}>
                  <span className={s.stampRing} />
                  <Check size={18} />
                </span>
                <span className={s.stampRows}>
                  {UPTIME_ROWS.map((row) => (
                    <span key={row.label}>
                      {row.label}
                      <b>{row.value}</b>
                    </span>
                  ))}
                </span>
              </span>
            </div>
          </div>
        </div>
      </figure>

      {/* What Superflow sees on the same page. */}
      <figure className={s.side}>
        <figcaption className={s.sideLabel}>What Superflow sees</figcaption>
        <div className={s.frame}>
          <div
            className={s.stage}
            role="img"
            aria-label={`Superflow's view of ${SITE}: ${SAME_SITE_FINDINGS.length} issues on the same page. ${SAME_SITE_FINDINGS.map((finding) => `${finding.kind}: ${finding.issue}`).join(". ")}.`}
          >
            <div className={s.chrome} aria-hidden="true">
              <span className={s.url}>{SITE}</span>
              <span className={s.verdictChecking}>
                <span className={s.spinner} />
                Checking
              </span>
              <span className={s.verdictIssues}>{SAME_SITE_FINDINGS.length} issues</span>
            </div>
            <div className={s.page} aria-hidden="true">
              <SamplePage />
              {SAME_SITE_FINDINGS.map((finding) => {
                const place = SPOT[finding.tone];
                if (!place) return null;
                return (
                  <span
                    key={finding.issue}
                    className={`${s.issue} ${place.step}`}
                    style={{ "--tone": AREA_COLORS[finding.tone] } as CSSProperties}
                  >
                    <span className={`${s.spot} ${place.spot}`} />
                    <span className={`${s.callout} ${place.callout}`}>
                      <span className={s.calloutTag}>{finding.kind}</span>
                      {finding.issue}
                    </span>
                  </span>
                );
              })}
              <span className={s.scan} />
            </div>
          </div>
        </div>
      </figure>
    </div>
  );
}
