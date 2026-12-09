import { HERO_HEADLINE, HERO_POINTS, HERO_SUBMIT, HERO_URL_PLACEHOLDER } from "../content";
import HeroAgents from "./HeroAgents";
import HeroForm from "./HeroForm";
import HeroSelection from "./HeroSelection";
import HeroTrusted from "./HeroTrusted";
import s from "./Hero.module.css";

/** The design's robot face, the second line's picture. */
const ROBOT_SRC = "/images/new-home-v2/hero/robot.svg";

/**
 * The v2 hero, from the Figma design: on a dashed 59px grid, the headline
 * "Faster [comment] Reviews / with [robot] AI checks" and three points on
 * the left; on the right the URL form as three square rows (field, agents,
 * black button) inside a design tool's selection box; the strip of agencies
 * that use it along the bottom. DM Sans throughout, as the design sets it.
 *
 * Words first: everything readable is server HTML in its end state, and the
 * intro (words rise, the pictures pop, an agent draws the selection, the
 * rows drop in) only animates into it. The busywork section's stage holds
 * the hero and scans it into the page under review as you scroll.
 */
export default function V2Hero() {
  try {
    return (
      <section className={s.hero} aria-labelledby="v2-hero-heading" data-v2-drag-bounds="">
        <div className={s.grid} aria-hidden="true" />

        <div className={s.content}>
          <div className={s.main}>
            <div className={s.copy}>
              <h1 id="v2-hero-heading" className={s.headline}>
                {HERO_HEADLINE.map((line, index) => (
                  <span key={line.before} className={s.line} data-line={index}>
                    <span className={s.word}>{line.before}</span>
                    {line.icon ? <span className={s.space}> </span> : null}
                    {line.icon === "bubble" ? (
                      <span className={`${s.icon} ${s.bubbleSlot}`} aria-hidden="true">
                        <span className={s.bubble} />
                      </span>
                    ) : line.icon === "robot" ? (
                      <span className={`${s.icon} ${s.robotSlot}`} aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element -- the design's vector, drawn at its own size */}
                        <img src={ROBOT_SRC} alt="" width={60} height={65} className={s.robot} />
                      </span>
                    ) : null}
                    {line.after ? (
                      <>
                        <span className={s.space}> </span>
                        <span className={s.word}>{line.after}</span>
                      </>
                    ) : null}
                    {index < HERO_HEADLINE.length - 1 ? <span className={s.space}> </span> : null}
                  </span>
                ))}
              </h1>
              <ul className={s.points}>
                {HERO_POINTS.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>

            <HeroSelection>
              <div className={s.form}>
                <HeroForm variant="stack" submitLabel={HERO_SUBMIT} placeholder={HERO_URL_PLACEHOLDER} middle={<HeroAgents />} />
              </div>
            </HeroSelection>
          </div>

          <HeroTrusted />
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
