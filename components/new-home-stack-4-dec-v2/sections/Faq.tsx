// v2 slot: questions. Renders v1's section until its v2 build replaces this file.
import FaqSection from "@/components/home-2026/FaqSection";
import { SITE_AGENTS_PRICE_LABEL } from "@/components/pricing-2026/site-agents-data";
import { buildStackFaq } from "@/components/new-home-stack-4-dec/content";

const FAQ_ITEMS = buildStackFaq(SITE_AGENTS_PRICE_LABEL);

export default function Faq() {
  return <FaqSection items={FAQ_ITEMS} />;
}
