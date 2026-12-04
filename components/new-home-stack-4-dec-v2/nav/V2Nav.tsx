import Image from "next/image";
import Link from "next/link";
import { HERO_CTA } from "@/components/new-home-stack-4-dec/content";
import { PillButton } from "../primitives/PillButton";
import { BRAND_NAME, START_APP_URL } from "../content";
import s from "./V2Nav.module.css";

/** The Superflow mark SiteNav uses (shared brand asset). */
const BRAND_MARK_SRC = "/images/home-2026/nav/superflow-mark.png";

/**
 * The v2 nav, as minimal as the reference: the Superflow mark and wordmark
 * on the left, in the page flow (it scrolls away with the hero), and one pill
 * CTA fixed to the top right for the whole page. The pill goes where the
 * hero's form goes. No menu: the footer carries the site links.
 *
 * Render it first inside V2Root, before the hero; it overlays the hero's top.
 */
export default function V2Nav() {
  try {
    return (
      <>
        <header className={s.header}>
          <div className={s.inner}>
            <Link className={s.brand} href="/" aria-label={`${BRAND_NAME} home`}>
              <Image className={s.mark} src={BRAND_MARK_SRC} alt="" width={20} height={19} loading="eager" />
              <span>{BRAND_NAME}</span>
            </Link>
          </div>
        </header>
        <div className={s.fixed}>
          <div className={s.inner}>
            <PillButton href={START_APP_URL} variant="dark" size="sm" className={s.cta}>
              {HERO_CTA}
            </PillButton>
          </div>
        </div>
      </>
    );
  } catch {
    return null;
  }
}
