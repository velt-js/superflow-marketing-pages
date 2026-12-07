import Image from "next/image";
import { HERO_TRUST_LOGOS, HERO_TRUSTED_LINE } from "../content";
import s from "./Hero.module.css";

/** The logos twice, back to back: the track slides one set's width and loops without a seam. */
const LOOP = [...HERO_TRUST_LOGOS, ...HERO_TRUST_LOGOS];

/**
 * "Trusted by web and marketing agencies", over a strip of customer logos
 * that slides left on its own (paused under the pointer, still and wrapped
 * for reduced motion). The second set is a copy hidden from screen readers.
 * The busywork scan cuts it with the rest of the hero (see heroScan).
 */
export default function HeroTrusted() {
  try {
    return (
      <div className={s.trusted}>
        <p className={s.trustedLine}>
          {HERO_TRUSTED_LINE.map((part) =>
            part.accent ? (
              <span key={part.text} className={s.trustedAccent}>
                {part.text}
              </span>
            ) : (
              part.text
            ),
          )}
        </p>
        <div className={s.logoStrip}>
          <ul className={s.logoTrack}>
            {LOOP.map((logo, index) => {
              const copy = index >= HERO_TRUST_LOGOS.length;
              return (
                <li key={`${logo.src}-${index}`} className={s.logoItem} aria-hidden={copy || undefined}>
                  <Image className={s.logo} src={logo.src} alt={copy ? "" : logo.alt} width={logo.width} height={logo.height} />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
