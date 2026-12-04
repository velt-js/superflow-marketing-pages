import styles from "@/components/home-new-2026/Sections.module.css";
import HeroUrlForm from "@/components/home-2026/HeroUrlForm";
import own from "./Ask.module.css";
import { ASK_CTA, ASK_HEADING, ASK_SMALL_PRINT, ASK_SUB } from "./content";

/** The heading one sentence to a line, so the price never breaks from its words. */
const HEADING_LINES = ASK_HEADING.split(/(?<=\.)\s+/);

/*
 * 7 / The ask, with the price. A centered band: the price in the heading, the
 * seat price under it, then the hero's own URL form (light, with this page's
 * button label) so it hands the URL to the same app onboarding as the hero.
 */
export default function AskSection() {
  return (
    <section className={`${styles.section} ${own.section}`} id="ask">
      <div className={styles.inner}>
        <div className={own.band}>
          <h2 className={`${styles.h2} ${own.heading}`}>
            {HEADING_LINES.map((line, index) => (
              <span key={line} className={styles.line}>
                {line}
                {index < HEADING_LINES.length - 1 ? " " : null}
              </span>
            ))}
          </h2>
          <p className={`${styles.sub} ${own.sub}`}>{ASK_SUB}</p>
          <div className={own.form}>
            <HeroUrlForm submitLabel={ASK_CTA} tone="light" />
          </div>
          <p className={own.small}>{ASK_SMALL_PRINT}</p>
        </div>
      </div>
    </section>
  );
}
