// v2 slot: footer with the last ask. Renders v1's footer until its v2 build replaces this file.
import SiteFooter from "@/components/home-2026/SiteFooter";
import { LAST_ASK_HEADING, LAST_ASK_SUB } from "@/components/new-home-stack-4-dec/content";

export default function Footer() {
  return <SiteFooter ctaHeading={LAST_ASK_HEADING} ctaSubtitle={LAST_ASK_SUB} />;
}
