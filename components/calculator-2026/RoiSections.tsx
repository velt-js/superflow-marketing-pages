// ROI explainer sections for /calculator, in the 2026 light idiom
// (#fbfbfd cards, #ececf1 hairline, 20px radius, serif headings, single
// #433df3 accent). Server components: content is static.
//
// Three sections, composed under the CostSection calculator:
//   RoiHowItWorks - the four steps behind the calculator's math
//   RoiOutputs    - what each of the three result numbers means
//   RoiCost       - the per-page AI credits price set against the recovery

import styles from "./RoiSections.module.css";
import {
  AI_CREDITS_INCLUDED,
  SITE_AGENTS_CAPABILITIES_SENTENCE,
  SITE_AGENTS_PRICE_LABEL,
  SITE_AGENTS_PRICE_USD,
} from "@/components/pricing-2026/site-agents-data";
import Link from "next/link";

/** The calculator's math, one step per card, in calculation order. */
const HOW_STEPS = [
  {
    title: "Count the review hours",
    description:
      "Assets per month times QA minutes per asset. That is the time your team already spends checking work before a client sees it.",
  },
  {
    title: "Agents take the first pass",
    description:
      "Superflow's AI agents run your checklist on every change and take roughly 70% of that manual pass: links, spelling, brand, layout, desktop and mobile.",
  },
  {
    title: "Hours become billings",
    description:
      "Every hour handed back times your hourly billing rate. Reviewers go back to billable work instead of first-pass QA.",
  },
  {
    title: "Multiply by twelve",
    description:
      "The headline number is yearly: what slow reviews were silently costing across every client, every month.",
  },
];

/** The calculator's three outputs, in display order. */
const OUTPUTS = [
  {
    value: "Hours back / mo",
    description:
      "Review time your team stops spending on the first pass. It shows up as capacity the same week.",
  },
  {
    value: "Reviewers' worth",
    description:
      "Those hours as full-time reviewer equivalents, at 160 working hours per month. Headcount you do not have to hire.",
  },
  {
    value: "Billings recovered / yr",
    description:
      "The bottom line: hours back times your billing rate, times twelve. This is the number to put next to the invoice.",
  },
];

/** The cost side of the ROI story, read from the /pricing data module. */
const COST_POINTS = [
  `AI page credits are ${SITE_AGENTS_PRICE_LABEL} (1 credit = 1 page scanned), with ${AI_CREDITS_INCLUDED.starter} free on Starter, ${AI_CREDITS_INCLUDED.growth}/month on Growth, and ${AI_CREDITS_INCLUDED.scale}/month on Scale.`,
  `Each credit covers ${SITE_AGENTS_CAPABILITIES_SENTENCE}.`,
  "Unchanged pages, human reviews, and guest approvals use 0 credits, and seats are per team member only.",
];

/**
 * "How the math works" - the calculator's formula as four numbered step
 * cards, so the headline figure above is checkable rather than magic.
 */
export function RoiHowItWorks() {
  return (
    <section className={styles.section} data-section="roi-how">
      <div className={styles.inner}>
        <h2 className={styles.heading}>How the math works</h2>
        <p className={styles.subheading}>
          The calculator only multiplies numbers you already know. Here is
          the whole formula, step by step.
        </p>
        <ol className={styles.stepGrid}>
          {HOW_STEPS.map((step, stepIndex) => (
            <li key={step.title} className={styles.stepCard}>
              <span className={styles.stepNumber}>
                {String(stepIndex + 1).padStart(2, "0")}
              </span>
              <span className={styles.stepTitle}>{step.title}</span>
              <span className={styles.stepDescription}>{step.description}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * "Three numbers that matter" - what each calculator output means, so
 * the reader can translate the result into capacity, headcount, and
 * revenue terms.
 */
export function RoiOutputs() {
  return (
    <section className={styles.section} data-section="roi-outputs">
      <div className={styles.inner}>
        <h2 className={styles.heading}>Three numbers that matter</h2>
        <div className={styles.outputGrid}>
          {OUTPUTS.map((output) => (
            <div key={output.value} className={styles.outputCard}>
              <span className={styles.outputValue}>{output.value}</span>
              <span className={styles.outputDescription}>
                {output.description}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * "Set that against what it costs" - the per-page AI credits price next
 * to the recovery, closing the ROI argument with the /pricing figures.
 */
export function RoiCost() {
  return (
    <section className={styles.section} data-section="roi-cost">
      <div className={styles.inner}>
        <div className={styles.costCard}>
          <div className={styles.costIntro}>
            <h2 className={styles.costHeading}>
              Set that against what it costs
            </h2>
            <p className={styles.costLede}>
              Superflow is priced per team seat, guests and unchanged pages are
              free, and AI page scans are {SITE_AGENTS_PRICE_LABEL} (1 credit =
              1 page, with {AI_CREDITS_INCLUDED.growth} credits/month included
              on Growth and {AI_CREDITS_INCLUDED.scale} on Scale). Scanning 500
              changed pages costs ${Math.round(SITE_AGENTS_PRICE_USD * 500)} a
              month while the calculator above shows five or six figures
              recovered per year.
            </p>
          </div>
          <ul className={styles.costPoints}>
            {COST_POINTS.map((point) => (
              <li key={point} className={styles.costPoint}>
                <svg
                  className={styles.costCheck}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12l5 5l10 -10" />
                </svg>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <Link className={styles.costCta} href="/pricing">
            See the full pricing breakdown
          </Link>
        </div>
      </div>
    </section>
  );
}
