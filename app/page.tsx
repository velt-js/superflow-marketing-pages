// The homepage: one client site followed from the agents' first review to
// checks after launch, drawn as a design-tool canvas (dotted grids, selection
// boxes, agents as multiplayer cursors, findings as comment bubbles). Drafted
// at /new-home-stack-4-dec-v2, which now redirects here. The homepage it
// replaced is kept, noindex, at /home-backup-8-dec.
//
// Copy comes from components/new-home-stack-4-dec/content.ts, plus the few
// labels in components/new-home-stack-4-dec-v2/content.ts; /index.md reads the
// same modules. The v2 toolkit (tokens, fonts, primitives) lives in
// components/new-home-stack-4-dec-v2/.
//
// NOTE: app/page.tsx shares the ROOT route segment with app/layout.tsx, so the
// layout's `title.template` ("%s | Superflow") does NOT apply here (Next.js only
// applies a template to CHILD segments). We therefore pass the brand suffix in
// the title ourselves; buildPageMetadata detects it and emits an absolute
// title. metadataBase, icons, and the site-wide Organization/WebSite JSON-LD
// stay inherited from app/layout.tsx.

import IntercomButton from "@/components/home/IntercomButton";
import { PAGE_DESCRIPTION, PAGE_TITLE, buildStackFaq } from "@/components/new-home-stack-4-dec/content";
import { SITE_AGENTS_PRICE_LABEL } from "@/components/pricing-2026/site-agents-data";
import V2Root from "@/components/new-home-stack-4-dec-v2/V2Root";
import V2Nav from "@/components/new-home-stack-4-dec-v2/nav/V2Nav";
import V2Hero from "@/components/new-home-stack-4-dec-v2/hero/V2Hero";
import Busywork from "@/components/new-home-stack-4-dec-v2/sections/Busywork";
import StoryTrack from "@/components/new-home-stack-4-dec-v2/sections/story-track/StoryTrack";
import BeforeHandoff from "@/components/new-home-stack-4-dec-v2/sections/BeforeHandoff";
import HumanReview from "@/components/new-home-stack-4-dec-v2/sections/HumanReview";
import AfterLaunch from "@/components/new-home-stack-4-dec-v2/sections/AfterLaunch";
import AiAgent from "@/components/new-home-stack-4-dec-v2/sections/AiAgent";
import Ask from "@/components/new-home-stack-4-dec-v2/sections/Ask";
import Testimonials from "@/components/new-home-stack-4-dec-v2/sections/Testimonials";
import Trust from "@/components/new-home-stack-4-dec-v2/sections/Trust";
import Integrations from "@/components/new-home-stack-4-dec-v2/sections/Integrations";
import Faq from "@/components/new-home-stack-4-dec-v2/sections/Faq";
import Footer from "@/components/new-home-stack-4-dec-v2/sections/Footer";
import { HOME_PATH } from "@/components/new-home-stack-4-dec-v2/content";
import { buildPageMetadata } from "@/app/_seo/page-metadata";
import { JsonLd } from "@/app/_seo/JsonLd";
import { PageJsonLd } from "@/app/_seo/PageJsonLd";
import { ORG_NAME, buildFaqPageSchema } from "@/app/_seo/schema";

const PAGE_TITLE_WITH_BRAND = `${PAGE_TITLE} | ${ORG_NAME}`;

export const metadata = buildPageMetadata({
  title: PAGE_TITLE_WITH_BRAND,
  description: PAGE_DESCRIPTION,
  path: HOME_PATH,
});

// The same questions the FAQ section shows, so the structured data matches
// what a visitor reads.
const FAQ_SCHEMA = buildFaqPageSchema(buildStackFaq(SITE_AGENTS_PRICE_LABEL));

export default function HomePage() {
  return (
    <V2Root>
      <PageJsonLd name={PAGE_TITLE_WITH_BRAND} description={PAGE_DESCRIPTION} path={HOME_PATH} />
      <JsonLd id="ld-faq-home" data={FAQ_SCHEMA} />
      <V2Nav />
      <main>
        {/* Sections in page order. Each lives in its own file in
            components/new-home-stack-4-dec-v2/sections/. The hero rides in
            the busywork section's pinned stage, where it is scanned into the
            page under review. */}
        <Busywork hero={<V2Hero />} />
        <StoryTrack>
          <BeforeHandoff />
          <HumanReview />
          <AfterLaunch />
          <AiAgent />
        </StoryTrack>
        <Ask />
        <Testimonials />
        <Trust />
        <Integrations />
        <Faq />
      </main>
      <Footer />

      <IntercomButton />
    </V2Root>
  );
}
