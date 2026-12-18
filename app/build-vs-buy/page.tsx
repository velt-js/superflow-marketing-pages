// /build-vs-buy: build your own website QA agents, or run Superflow's.
// Linked from the Resources menu (Evaluate) and the footer's Resources column.
//
// All copy, the parts list, the calculator's inputs and the FAQ live in
// components/build-vs-buy-2026/content.ts, shared with /build-vs-buy.md.

import V2Root from "@/components/new-home-stack-4-dec-v2/V2Root";
import V2Nav from "@/components/new-home-stack-4-dec-v2/nav/V2Nav";
import Footer from "@/components/new-home-stack-4-dec-v2/sections/Footer";
import IntercomButton from "@/components/home/IntercomButton";
import BuildVsBuyPage from "@/components/build-vs-buy-2026/BuildVsBuyPage";
import {
  BUILD_VS_BUY_DESCRIPTION,
  BUILD_VS_BUY_FAQ,
  BUILD_VS_BUY_NAV_LABEL,
  BUILD_VS_BUY_PATH,
  BUILD_VS_BUY_TITLE,
} from "@/components/build-vs-buy-2026/content";
import { buildPageMetadata } from "@/app/_seo/page-metadata";
import { JsonLd } from "@/app/_seo/JsonLd";
import { PageJsonLd } from "@/app/_seo/PageJsonLd";
import { SITE_URL, buildFaqPageSchema } from "@/app/_seo/schema";

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: BUILD_VS_BUY_TITLE,
  description: BUILD_VS_BUY_DESCRIPTION,
  path: BUILD_VS_BUY_PATH,
});

const FAQ_SCHEMA = buildFaqPageSchema(
  BUILD_VS_BUY_FAQ.map(({ question, answer }) => ({ question, answer })),
);

export default function BuildVsBuyRoute() {
  try {
    return (
      <V2Root>
        <PageJsonLd
          name={`${BUILD_VS_BUY_TITLE} | Superflow`}
          description={BUILD_VS_BUY_DESCRIPTION}
          path={BUILD_VS_BUY_PATH}
          trail={[{ name: BUILD_VS_BUY_NAV_LABEL, url: `${SITE_URL}${BUILD_VS_BUY_PATH}` }]}
        />
        <JsonLd id="ld-build-vs-buy-faq" data={FAQ_SCHEMA} />

        <V2Nav />
        <main>
          <BuildVsBuyPage />
        </main>
        <Footer />
        <IntercomButton />
      </V2Root>
    );
  } catch {
    return null;
  }
}
