import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import s from "./PillButton.module.css";

type PillLook = {
  /**
   * primary: blue fill, brighter blue on hover (the main CTA).
   * dark: near-black fill that turns blue on hover (the fixed nav pill).
   * outline: 2px blue ring that fills blue on hover; set `data-v2-hover-fill`
   * on a parent row or card and the pill fills when that parent is hovered.
   * outline-light: the same ring in white, for a blue card.
   */
  variant?: "primary" | "dark" | "outline" | "outline-light";
  /** lg: 50px tall, 18px text (46px and 16px on phones). sm: the 31px nav pill. */
  size?: "lg" | "sm";
  /** Full width below 1024px, as the style does for CTAs in panels. */
  blockOnMobile?: boolean;
  className?: string;
  children: ReactNode;
};

type PillLinkProps = PillLook & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children" | "href">;
type PillActionProps = PillLook & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

/**
 * The style's pill button. Renders a link when given `href` (next/link for
 * paths that start with "/", a plain anchor otherwise) and a button when not.
 * Hover swaps the fill color over 0.4s (mouse only); press scales to 0.97 for
 * 160ms; keyboard focus gets a 2px blue ring.
 */
export function PillButton(props: PillLinkProps | PillActionProps) {
  try {
    const { variant = "primary", size = "lg", blockOnMobile = false, className, children, ...rest } = props;
    const classes = [s.pill, s[variant], s[size], blockOnMobile ? s.block : "", className].filter(Boolean).join(" ");

    if ("href" in rest && typeof rest.href === "string") {
      const { href, ...anchor } = rest as Omit<PillLinkProps, keyof PillLook>;
      if (href.startsWith("/")) {
        return (
          <Link href={href} className={classes} {...anchor}>
            {children}
          </Link>
        );
      }
      return (
        <a href={href} className={classes} {...anchor}>
          {children}
        </a>
      );
    }

    const { type = "button", ...button } = rest as Omit<PillActionProps, keyof PillLook>;
    return (
      <button type={type} className={classes} {...button}>
        {children}
      </button>
    );
  } catch {
    return null;
  }
}
