// /new-home-stack-4-dec-v2 - the /new-home-stack-4-dec draft, same words,
// restyled as a design-tool canvas (dotted grids, selection boxes, agents as
// multiplayer cursors, findings as comment bubbles). Noindex and out of the
// sitemap and llms files while it is a draft, like v1.
//
// Copy comes from components/new-home-stack-4-dec/content.ts, plus the few
// labels in components/new-home-stack-4-dec-v2/content.ts. The v2 toolkit
// (tokens, fonts, primitives) lives in components/new-home-stack-4-dec-v2/.

import IntercomButton from "@/components/home/IntercomButton";
import { PAGE_DESCRIPTION, PAGE_TITLE } from "@/components/new-home-stack-4-dec/content";
import V2Root from "@/components/new-home-stack-4-dec-v2/V2Root";
import V2Nav from "@/components/new-home-stack-4-dec-v2/nav/V2Nav";
import V2Hero from "@/components/new-home-stack-4-dec-v2/hero/V2Hero";
import Busywork from "@/components/new-home-stack-4-dec-v2/sections/Busywork";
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
import { STACK_HOME_V2_PATH } from "@/components/new-home-stack-4-dec-v2/content";
import { buildPageMetadata } from "@/app/_seo/page-metadata";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: STACK_HOME_V2_PATH,
  noindex: true,
});

export default function NewHomeStackV2Page() {
  return (
    <V2Root>
      <V2Nav />
      {/* Sections in page order. Each lives in its own file in
          components/new-home-stack-4-dec-v2/sections/. The hero rides in
          the busywork section's pinned stage, where it is scanned into the
          page under review. */}
      <Busywork hero={<V2Hero />} />
      <BeforeHandoff />
      <HumanReview />
      <AfterLaunch />
      <AiAgent />
      <Ask />
      <Testimonials />
      <Trust />
      <Integrations />
      <Faq />
      <Footer />

      <IntercomButton />
    </V2Root>
  );
}
