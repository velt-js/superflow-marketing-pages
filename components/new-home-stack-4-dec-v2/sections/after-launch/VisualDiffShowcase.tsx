"use client";

import {
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useAudience } from "../../AudienceContext";
import {
  VISUAL_DIFF_BY_AUDIENCE,
  type VisualDiffSceneId,
  type VisualDiffVersionId,
} from "./afterLaunch.content";
import s from "./AfterLaunch.module.css";

type DiffMode = "split" | "highlight";
type SceneVariant = "before" | "after" | "highlight";

const SPLIT_MIN = 8;
const SPLIT_MAX = 92;
const SPLIT_DEFAULT = 48;
const SPLIT_STEP = 5;

const SPLIT_PRESETS: readonly { label: string; pct: number }[] = [
  { label: "Before", pct: 86 },
  { label: "50 / 50", pct: 50 },
  { label: "After", pct: 14 },
];

function clampSplit(value: number): number {
  return Math.max(SPLIT_MIN, Math.min(SPLIT_MAX, Math.round(value)));
}

/**
 * Miniature live-page snapshot preview for each (audience, version) pair.
 * Stacked in Split mode (before clipped over after) and annotated in Highlight
 * diff mode. Uses semantic blocks with zero nested decorative SVGs so the
 * whole showcase stays well within the homepage DOM budget.
 */
function SnapshotScene({ scene, variant }: { scene: VisualDiffSceneId; variant: SceneVariant }) {
  const isAfter = variant === "after" || variant === "highlight";
  const showRings = variant === "highlight";

  if (scene === "agencies-v14") {
    const pillCls = isAfter
      ? showRings
        ? `${s.scenePill} ${s.scenePillSolidBad}`
        : `${s.scenePill} ${s.scenePillBad}`
      : `${s.scenePill} ${s.scenePillGood}`;
    const bannerCls = isAfter
      ? `${s.sceneBanner} ${s.sceneBannerPromo} ${showRings ? s.diffRingChange : ""}`
      : `${s.sceneBanner} ${s.sceneBannerBase}`;
    const ctaCls = `${s.sceneCtaZone} ${isAfter && showRings ? s.diffRingBreak : ""}`;

    return (
      <div className={s.scene}>
        <div className={s.sceneTop}>
          <span className={s.sceneBrand} data-mark="L" data-accent="dark">
            Lumiere Med Spa
          </span>
          <span className={pillCls}>{isAfter ? "Meta Pixel: pre-consent" : "OneTrust: Gated"}</span>
        </div>

        <div className={s.scenePhone}>
          <div className={s.sceneNav}>
            lumieremedspa.com/book
            <span className={s.sceneMono}>390px</span>
          </div>
          <div className={bannerCls}>
            {isAfter ? "Spring Glow: 20% off" : "Standard header height"}
            <strong className={isAfter ? s.sceneToneBlue : s.sceneToneGood}>
              {isAfter ? "+84px" : "0px shift"}
            </strong>
          </div>
          <p className={s.sceneTitle}>Book your skin consultation</p>
          <div className={ctaCls}>
            <span className={s.scenePrimaryBtn}>Book a visit</span>
            {isAfter ? (
              <span className={s.sceneChatOverlap}>Chat widget · Blocked</span>
            ) : (
              <span className={s.sceneClearNote}>CTA clear · Chat docked</span>
            )}
          </div>
        </div>

        <div className={s.sceneFoot}>
          {isAfter ? "v14 · Today 2:14 PM" : "v13 · Yesterday"}
          <strong className={isAfter ? s.sceneToneBad : s.sceneToneGood}>
            {isAfter ? "2 regressions found" : "0 regressions"}
          </strong>
        </div>
      </div>
    );
  }

  if (scene === "agencies-v13") {
    return (
      <div className={s.scene}>
        <div className={s.sceneTop}>
          <span className={s.sceneBrand} data-mark="L" data-accent="dark">
            Lumiere Med Spa
          </span>
          <span className={`${s.scenePill} ${isAfter ? s.scenePillGood : s.scenePillBad}`}>
            {isAfter ? "Clean baseline" : "1 issue"}
          </span>
        </div>

        <div className={s.sceneCard}>
          <div className={s.sceneRow}>
            {isAfter ? "All live checks passed" : "Prior snapshot (v12)"}
            <span className={`${s.scenePill} ${isAfter ? s.scenePillGood : s.scenePillBad}`}>
              {isAfter ? "0 issues" : "1 issue"}
            </span>
          </div>
          <div className={s.sceneGrid2}>
            <div className={`${s.sceneTile} ${isAfter && showRings ? s.diffRingClean : ""}`}>
              <strong className={s.sceneTileHead}>Austin Clinic link</strong>
              <span className={isAfter ? s.sceneToneGood : s.sceneToneBad}>
                {isAfter ? "Restored (200 OK)" : "HTTP 404 in v12"}
              </span>
            </div>
            <div className={`${s.sceneTile} ${isAfter && showRings ? s.diffRingChange : ""}`}>
              <strong className={s.sceneTileHead}>Cards &amp; 390px CTA</strong>
              <span className={isAfter ? s.sceneToneGood : s.sceneToneMuted}>
                {isAfter ? "Spacing fixed · Pass" : "Card spacing off"}
              </span>
            </div>
          </div>
        </div>

        <div className={s.sceneFoot}>
          {isAfter ? "v13 · Yesterday" : "v12 · Tue 11:05 AM"}
          <strong className={isAfter ? s.sceneToneGood : s.sceneToneBad}>
            {isAfter ? "Clean baseline" : "1 regression"}
          </strong>
        </div>
      </div>
    );
  }

  if (scene === "agencies-v12") {
    const priceCls = isAfter
      ? `${s.sceneTileCard} ${showRings ? s.diffRingChange : s.sceneTileBlue}`
      : s.sceneTileCard;
    const clinicCls = isAfter
      ? `${s.sceneTileCard} ${showRings ? s.diffRingBreak : s.sceneTileRed}`
      : s.sceneTileCard;

    return (
      <div className={s.scene}>
        <div className={s.sceneTop}>
          <span className={s.sceneBrand} data-mark="L" data-accent="dark">
            Lumiere Med Spa · Pricing
          </span>
          <span className={`${s.scenePill} ${s.scenePillMuted}`}>/book</span>
        </div>

        <div className={`${s.sceneGrid2} ${s.sceneGridCenter}`}>
          <div className={priceCls}>
            <div className={s.sceneRow}>
              HydraFacial
              <span className={`${s.scenePill} ${isAfter ? s.scenePillSolidBlue : s.scenePillMuted}`}>
                {isAfter ? "Changed" : "Baseline"}
              </span>
            </div>
            <p className={s.scenePrice}>{isAfter ? "$195 / session" : "$180 / session"}</p>
            <p className={s.sceneSub}>{isAfter ? "Edited by client in CMS" : "Published baseline price"}</p>
          </div>

          <div className={clinicCls}>
            <div className={s.sceneRow}>
              Austin Clinic
              <span className={`${s.scenePill} ${isAfter ? s.scenePillSolidBad : s.scenePillGood}`}>
                {isAfter ? "HTTP 404" : "200 OK"}
              </span>
            </div>
            <p className={s.sceneSub}>Congress Ave, Suite 410</p>
            <div className={`${s.sceneLinkBar} ${isAfter ? s.sceneLinkBad : s.sceneLinkOk}`}>
              Book Austin Clinic
              <strong>{isAfter ? "Dead link" : "Valid"}</strong>
            </div>
          </div>
        </div>

        <div className={s.sceneFoot}>
          {isAfter ? "v12 · Tue 11:05 AM" : "v11 · Mon 9:00 AM"}
          <strong className={isAfter ? s.sceneToneBad : s.sceneToneGood}>
            {isAfter ? "1 broken link (HTTP 404)" : "All clinic links 200 OK"}
          </strong>
        </div>
      </div>
    );
  }

  if (scene === "webteams-v14") {
    const contrastPill = isAfter
      ? showRings
        ? `${s.scenePill} ${s.scenePillSolidBad}`
        : `${s.scenePill} ${s.scenePillWarn}`
      : `${s.scenePill} ${s.scenePillGood}`;
    const toggleCls = `${s.sceneToggleBar} ${isAfter && showRings ? s.diffRingChange : ""}`;
    const ssoCls = `${s.sceneSsoBox} ${
      isAfter ? (showRings ? s.diffRingBreak : s.sceneSsoBad) : s.sceneSsoOk
    }`;

    return (
      <div className={s.scene}>
        <div className={s.sceneTop}>
          <span className={s.sceneBrand} data-mark="M" data-accent="blue">
            Meridian Cloud · /pricing
          </span>
          <span className={contrastPill}>
            {isAfter ? "Contrast 3.1:1 (Fail)" : "Contrast 5.4:1 (AA)"}
          </span>
        </div>

        <div className={s.sceneCard}>
          <div className={toggleCls}>
            <span className={isAfter ? s.sceneToggleWarn : s.sceneToggleOk}>
              {isAfter ? "Annual · 3.1:1 fail" : "Annual · 5.4:1 AA"}
            </span>
            <strong className={isAfter ? s.sceneToneBlue : s.sceneToneGood}>
              {isAfter ? "CMS script changed" : "Toggle crisp"}
            </strong>
          </div>

          <div className={ssoCls}>
            <div className={s.sceneRow}>
              Enterprise SSO
              <span className={s.sceneToneMuted}>Custom SAML</span>
            </div>
            <div className={s.sceneFormRow}>
              alex@acme.io
              <strong className={isAfter ? s.sceneFormBtnBad : s.sceneFormBtnOk}>Request SSO Demo</strong>
            </div>
            <div className={isAfter ? s.sceneErrorBar : s.scenePassBar}>
              {isAfter ? "TypeError: tier handler null" : "Form submits cleanly (200 OK)"}
              <strong>{isAfter ? "Blocked" : "Pass"}</strong>
            </div>
          </div>
        </div>

        <div className={s.sceneFoot}>
          {isAfter ? "v14 · Today 3:40 PM" : "v13 · Yesterday"}
          <strong className={isAfter ? s.sceneToneBad : s.sceneToneGood}>
            {isAfter ? "2 regressions found" : "0 regressions"}
          </strong>
        </div>
      </div>
    );
  }

  if (scene === "webteams-v13") {
    return (
      <div className={s.scene}>
        <div className={s.sceneTop}>
          <span className={s.sceneBrand} data-mark="M" data-accent="blue">
            Meridian Cloud · /pricing
          </span>
          <span className={`${s.scenePill} ${isAfter ? s.scenePillGood : s.scenePillBad}`}>
            {isAfter ? "Clean baseline" : "1 issue"}
          </span>
        </div>

        <div className={s.sceneCard}>
          <div className={s.sceneRow}>
            {isAfter ? "All regional locales passed" : "Prior snapshot (v12)"}
            <span className={`${s.scenePill} ${isAfter ? s.scenePillGood : s.scenePillBad}`}>
              {isAfter ? "0 issues" : "1 issue"}
            </span>
          </div>
          <div className={s.sceneGrid2}>
            <div className={`${s.sceneTile} ${isAfter && showRings ? s.diffRingClean : ""}`}>
              <strong className={s.sceneTileHead}>EU Privacy Opt-Out</strong>
              <span className={isAfter ? s.sceneToneGood : s.sceneToneBad}>
                {isAfter ? "Patched (200 OK)" : "HTTP 404 in v12"}
              </span>
            </div>
            <div className={s.sceneTile}>
              <strong className={s.sceneTileHead}>SSO Form &amp; Contrast</strong>
              <span className={s.sceneToneGood}>5.4:1 AA · 200 OK</span>
            </div>
          </div>
        </div>

        <div className={s.sceneFoot}>
          {isAfter ? "v13 · Yesterday" : "v12 · Mon 4:15 PM"}
          <strong className={isAfter ? s.sceneToneGood : s.sceneToneBad}>
            {isAfter ? "Clean baseline" : "1 regression"}
          </strong>
        </div>
      </div>
    );
  }

  // webteams-v12
  const templateCls = isAfter
    ? `${s.sceneBlock} ${showRings ? s.diffRingChange : s.sceneBlockBlue}`
    : s.sceneBlock;
  const footerCls = isAfter
    ? `${s.sceneBlock} ${showRings ? s.diffRingBreak : s.sceneBlockRed}`
    : s.sceneBlock;

  return (
    <div className={s.scene}>
      <div className={s.sceneTop}>
        <span className={s.sceneBrand} data-mark="M" data-accent="blue">
          Meridian Cloud · EU Footer
        </span>
        <span className={`${s.scenePill} ${s.scenePillMuted}`}>EU locale</span>
      </div>

      <div className={s.sceneCard}>
        <div className={templateCls}>
          <div className={s.sceneRow}>
            Footer Legal Template
            <span className={`${s.scenePill} ${isAfter ? s.scenePillSolidBlue : s.scenePillMuted}`}>
              {isAfter ? "v2.4 · Changed" : "v2.3"}
            </span>
          </div>
          <p className={s.sceneSub}>
            {isAfter ? "Updated across regional EU locales." : "Prior regional legal template."}
          </p>
        </div>

        <div className={footerCls}>
          <div className={s.sceneRow}>
            Terms · DPA · EU Privacy Opt-Out
            <span className={`${s.scenePill} ${isAfter ? s.scenePillSolidBad : s.scenePillGood}`}>
              {isAfter ? "HTTP 404 (EU)" : "200 OK"}
            </span>
          </div>
          <p className={s.sceneSub}>
            {isAfter ? "Privacy opt-out link returns 404 on EU locales." : "All EU footer links return 200 OK."}
          </p>
        </div>
      </div>

      <div className={s.sceneFoot}>
        {isAfter ? "v12 · Mon 4:15 PM" : "v11 · Fri 10:00 AM"}
        <strong className={isAfter ? s.sceneToneBad : s.sceneToneGood}>
          {isAfter ? "1 EU link broken" : "All EU links valid"}
        </strong>
      </div>
    </div>
  );
}

/**
 * Full-width interactive visual change history and before/after diff showcase
 * for Section 2. Monitor. Adapts live to the Hero audience tab while locking
 * panel heights so switching snapshots, modes, or audiences causes 0px shift.
 */
export function VisualDiffShowcase() {
  const { audienceId } = useAudience();
  const data = VISUAL_DIFF_BY_AUDIENCE[audienceId] ?? VISUAL_DIFF_BY_AUDIENCE.all;

  const [selectedId, setSelectedId] = useState<VisualDiffVersionId>("v14");
  const [mode, setMode] = useState<DiffMode>("split");
  const [splitPct, setSplitPct] = useState<number>(SPLIT_DEFAULT);

  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<boolean>(false);

  const ver = data.snapshots.find((snap) => snap.id === selectedId) ?? data.snapshots[0];
  const isClean = ver.status === "clean";
  const isSplit = mode === "split";

  const updateSplitFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    setSplitPct(clampSplit(((clientX - rect.left) / rect.width) * 100));
  };

  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isSplit) return;
    draggingRef.current = true;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events without an active pointer.
    }
    updateSplitFromClientX(event.clientX);
  };

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !isSplit) return;
    updateSplitFromClientX(event.clientX);
  };

  const handleStagePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is already released.
    }
  };

  const handleSliderKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      setSplitPct((prev) => clampSplit(prev - SPLIT_STEP));
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      setSplitPct((prev) => clampSplit(prev + SPLIT_STEP));
    } else if (event.key === "Home") {
      event.preventDefault();
      setSplitPct(SPLIT_MIN);
    } else if (event.key === "End") {
      event.preventDefault();
      setSplitPct(SPLIT_MAX);
    }
  };

  try {
    return (
      <div className={s.diffFrame}>
        <div className={s.diffGrid}>
          {/* Left column: snapshot timeline + fixed-height diagnosis boxes */}
          <div className={s.diffLeft}>
            <div className={s.diffLeftHead}>
              <span className={s.diffLeftTitle}>Snapshot history</span>
              <span className={s.diffPathPill}>{data.pagePath}</span>
            </div>

            <div className={s.diffList} role="group" aria-label="Snapshot history">
              {data.snapshots.map((snap) => {
                const active = snap.id === ver.id;
                return (
                  <button
                    key={snap.id}
                    type="button"
                    aria-pressed={active}
                    data-status={snap.status}
                    className={`${s.diffSnapBtn} ${active ? s.diffSnapActive : ""}`}
                    onClick={() => setSelectedId(snap.id)}
                  >
                    <span className={s.diffSnapMain}>
                      <span className={s.diffSnapTop}>
                        <code className={s.diffSnapVer}>{snap.shortLabel}</code> · {snap.timeLabel}
                      </span>
                      <span className={s.diffSnapSource}>{snap.source}</span>
                    </span>
                    <span
                      className={`${s.diffStatusBadge} ${
                        snap.status === "clean" ? s.diffBadgeClean : s.diffBadgeBroken
                      }`}
                    >
                      {snap.statusBadge}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={s.diffDiag}>
              <div className={`${s.diagBox} ${s.diagChanged}`}>
                <div className={s.diagHead}>
                  <span className={`${s.diagLabel} ${s.diagLabelBlue}`}>What changed</span>
                  <span className={s.diagRange}>
                    {ver.prevLabel} to {ver.shortLabel}
                  </span>
                </div>
                <p className={s.diagText}>{ver.changed}</p>
              </div>

              <div className={`${s.diagBox} ${isClean ? s.diagClean : s.diagBroken}`}>
                <span className={`${s.diagLabel} ${isClean ? s.diagLabelGreen : s.diagLabelRed}`}>
                  {isClean ? "Status: Clean baseline" : "What broke"}
                </span>
                <p className={s.diagText}>{ver.broke}</p>
              </div>
            </div>
          </div>

          {/* Right column: visual diff viewer with locked heights in both modes */}
          <div className={s.diffRight}>
            <div className={s.diffViewerHead}>
              <span className={s.diffCompareTitle}>{ver.compareTitle}</span>
              <div className={s.diffModeGroup} role="group" aria-label="Diff view mode">
                <button
                  type="button"
                  aria-pressed={isSplit}
                  className={`${s.diffModeBtn} ${isSplit ? s.diffModeActive : ""}`}
                  onClick={() => setMode("split")}
                >
                  Split
                </button>
                <button
                  type="button"
                  aria-pressed={!isSplit}
                  className={`${s.diffModeBtn} ${!isSplit ? s.diffModeActive : ""}`}
                  onClick={() => setMode("highlight")}
                >
                  Highlight diff
                </button>
              </div>
            </div>

            <div className={s.diffStrip}>
              {isSplit ? (
                <>
                  <span className={s.diffStripBefore}>Before: {ver.prevLabel}</span>
                  <span className={s.diffStripAfter} data-status={ver.status}>
                    After: {ver.shortLabel} ({ver.statusBadge})
                  </span>
                </>
              ) : (
                <>
                  <span className={s.diffStripOverlay}>
                    Overlay: {ver.prevLabel} vs. {ver.shortLabel}
                  </span>
                  <span className={s.diffLegend}>
                    <span className={s.diffLegendChanged}>Changed</span>
                    <span className={isClean ? s.diffLegendClean : s.diffLegendBroken}>
                      {isClean ? "Clean" : "Broke"}
                    </span>
                  </span>
                </>
              )}
            </div>

            <div
              ref={stageRef}
              role="region"
              aria-label={`${ver.compareTitle}. ${ver.changed} ${ver.broke}`}
              className={`${s.diffStage} ${isSplit ? s.diffStageSplit : ""}`}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerEnd}
              onPointerCancel={handleStagePointerEnd}
            >
              {isSplit ? (
                <>
                  <div className={s.diffLayer} aria-hidden="true">
                    <SnapshotScene scene={ver.scene} variant="after" />
                  </div>
                  <div
                    className={s.diffLayer}
                    style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                    aria-hidden="true"
                  >
                    <SnapshotScene scene={ver.scene} variant="before" />
                  </div>
                  <div className={s.diffDivider} style={{ left: `${splitPct}%` }}>
                    <button
                      type="button"
                      role="slider"
                      aria-label="Drag to compare before and after snapshots"
                      aria-valuemin={SPLIT_MIN}
                      aria-valuemax={SPLIT_MAX}
                      aria-valuenow={splitPct}
                      aria-valuetext={`${splitPct}% before snapshot visible`}
                      className={s.diffHandle}
                      onKeyDown={handleSliderKeyDown}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </>
              ) : (
                <div className={s.diffLayer} aria-hidden="true">
                  <SnapshotScene scene={ver.scene} variant="highlight" />
                </div>
              )}
            </div>

            <div className={s.diffFooter}>
              {isSplit ? (
                <>
                  <div className={s.diffPresets} role="group" aria-label="Split position presets">
                    {SPLIT_PRESETS.map((preset) => {
                      const active = splitPct === preset.pct;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          aria-pressed={active}
                          className={`${s.diffPresetBtn} ${active ? s.diffPresetActive : ""}`}
                          onClick={() => setSplitPct(preset.pct)}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className={s.diffReadout}>Split: {splitPct}%</span>
                </>
              ) : (
                <>
                  <span className={s.diffFootNote}>Highlighted visual changes and broken elements</span>
                  <span className={s.diffReadout}>Overlay active</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
