import V2Root from "@/components/new-home-stack-4-dec-v2/V2Root";
import {
  VisualDiffShowcase,
  type VisualDiffLayout,
} from "@/components/new-home-stack-4-dec-v2/sections/after-launch/VisualDiffShowcase";
import s from "@/components/new-home-stack-4-dec-v2/sections/after-launch/AfterLaunch.module.css";

// TEMP review-only route: the Monitor section's visual diff showcase in each
// layout option, framed the way the homepage frames it. Delete once one is
// picked and promoted.
const OPTIONS: readonly { layout: VisualDiffLayout; label: string }[] = [
  { layout: "tabs", label: "Option A: tabs on top, full-width viewer" },
  { layout: "rail", label: "Option B: wide viewer, snapshot rail" },
  { layout: "pair", label: "Option C: before and after side by side" },
];

export const metadata = { robots: { index: false, follow: false } };

export default function VisualDiffLayoutsPreviewPage() {
  return (
    <V2Root>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "32px 16px" }}>
        {OPTIONS.map((option) => (
          <section key={option.layout} data-option={option.layout} style={{ marginBottom: 48 }}>
            <p style={{ font: "600 14px system-ui", margin: "0 0 10px" }}>{option.label}</p>
            <div className={s.diffFeature}>
              <VisualDiffShowcase layout={option.layout} />
            </div>
          </section>
        ))}
      </div>
    </V2Root>
  );
}
