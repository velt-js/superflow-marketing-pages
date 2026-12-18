"use client";

import type { ReactNode } from "react";
import { PillButton } from "@/components/new-home-stack-4-dec-v2/primitives";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents } from "@/lib/analytics/events";
import { BUILD_VS_BUY_PATH } from "./content";

type CtaKind = "signup" | "demo" | "pricing" | "mcp";

const EVENT_FOR_KIND: Record<CtaKind, string> = {
  signup: AnalyticsEvents.SIGNUP_CTA_CLICKED,
  demo: AnalyticsEvents.BOOK_DEMO_CLICKED,
  pricing: AnalyticsEvents.PRICING_CTA_CLICKED,
  mcp: AnalyticsEvents.CTA_CLICK,
};

/**
 * A pill link on /build-vs-buy that records which CTA a reader chose and
 * where on the page it sat. Tracking can never block the navigation.
 *
 * @param props.kind - What the link leads to, which picks the event name.
 * @param props.placement - The section the link sits in, sent as `source`.
 */
export default function CtaLink({
  href,
  kind,
  placement,
  variant = "primary",
  size = "lg",
  blockOnMobile = false,
  className,
  children,
}: {
  href: string;
  kind: CtaKind;
  placement: string;
  variant?: "primary" | "dark" | "outline";
  size?: "lg" | "sm";
  blockOnMobile?: boolean;
  className?: string;
  children: ReactNode;
}) {
  function handleClick() {
    try {
      analytics.trackEvent(EVENT_FOR_KIND[kind], { source: placement, page: BUILD_VS_BUY_PATH });
    } catch {
      // Analytics errors must never block navigation.
    }
  }

  try {
    return (
      <PillButton
        href={href}
        variant={variant}
        size={size}
        blockOnMobile={blockOnMobile}
        className={className}
        onClick={handleClick}
      >
        {children}
      </PillButton>
    );
  } catch {
    return null;
  }
}
