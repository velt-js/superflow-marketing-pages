import Image from "next/image";
import Link from "next/link";
import { HERO_CTA, LAST_ASK_HEADING, LAST_ASK_SUB } from "@/components/new-home-stack-4-dec/content";
import { SolutionsFooterLinks } from "@/components/solutions-2026/SolutionsChrome";
import { BRAND_NAME, START_APP_URL } from "../content";
import { DottedGrid, MonoLabel, PillButton, RuledHeading, V2Container, V2Text } from "../primitives";
import FooterCursors from "./footer/FooterCursors";
import { FOOTER_COLUMNS, FOOTER_COPYRIGHT, FOOTER_TAGLINE, LEGAL_LINKS, type FooterColumn } from "./footer/footer.links";
import s from "./footer/Footer.module.css";

/** The Superflow mark the nav uses (shared brand asset). */
const BRAND_MARK_SRC = "/images/home-2026/nav/superflow-mark.png";

function LinkColumn({ column }: { column: FooterColumn }) {
  return (
    <div className={s.column}>
      <MonoLabel as="h3" className={s.columnTitle}>
        {column.title}
      </MonoLabel>
      <ul className={s.links}>
        {column.solutions ? <SolutionsFooterLinks linkClassName={s.link} /> : null}
        {column.links.map((link) => {
          const isExternal = /^https?:\/\//i.test(link.href);
          const content = (
            <>
              {link.label}
              {link.paid ? (
                <span className={s.paid} aria-hidden="true">
                  $
                </span>
              ) : null}
            </>
          );
          return (
            <li key={link.label}>
              {isExternal ? (
                <a href={link.href} className={s.link} target="_blank" rel="noopener noreferrer">
                  {content}
                </a>
              ) : (
                <Link href={link.href} className={s.link}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * 10 / Footer, in the reference's footer style. First the closing ask on a
 * dotted canvas: the last heading at display size, the line under it, and the blue pill to the same start page the
 * hero form and the nav pill use, with two agent cursors resting beside it.
 * Then the light footer band behind a dashed rule: the mark and the line about
 * Superflow, the same link groups as the site footer in the style's tiny mono
 * capitals, and one centered mono line with the copyright and legal links.
 */
export default function Footer() {
  try {
    return (
      <footer className={s.footer}>
        <section className={s.ask} aria-labelledby="v2-last-ask-heading">
          <DottedGrid trail />
          <V2Container width="narrow" className={s.askInner}>
            <div className={s.askWords}>
              <RuledHeading id="v2-last-ask-heading" size="display" align="center" className={s.askHeading}>
                {LAST_ASK_HEADING}
              </RuledHeading>
              <V2Text variant="intro" align="center" className={s.askSub}>
                {LAST_ASK_SUB}
              </V2Text>
              <PillButton href={START_APP_URL} blockOnMobile className={s.askCta}>
                {HERO_CTA}
              </PillButton>
              <FooterCursors />
            </div>
          </V2Container>
        </section>

        <div className={s.band}>
          <V2Container width="wide" className={s.bandInner}>
            <div className={s.brand}>
              <Link className={s.brandLink} href="/" aria-label={`${BRAND_NAME} home`}>
                <Image className={s.mark} src={BRAND_MARK_SRC} alt="" width={20} height={19} />
                <span>{BRAND_NAME}</span>
              </Link>
              <V2Text variant="small" className={s.tagline}>
                {FOOTER_TAGLINE}
              </V2Text>
            </div>

            <nav className={s.nav} aria-label="Footer">
              {FOOTER_COLUMNS.map((column) => (
                <LinkColumn key={column.title} column={column} />
              ))}
            </nav>
          </V2Container>

          <div className={s.legal}>
            <V2Container width="wide">
              <p className={s.legalLine}>
                {FOOTER_COPYRIGHT}{" "}
                {LEGAL_LINKS.map((link, index) => (
                  <span key={link.label}>
                    <Link href={link.href} className={s.legalLink}>
                      {link.label}
                    </Link>
                    {index < LEGAL_LINKS.length - 1 ? ", " : "."}
                  </span>
                ))}
              </p>
            </V2Container>
          </div>
        </div>
      </footer>
    );
  } catch {
    return null;
  }
}
