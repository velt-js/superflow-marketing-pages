// /pricing: Zen v2 light-canvas pricing page. Static page (no Sanity); tier
// copy and comparison-table rows live in components/pricing/pricing-data.ts,
// AI page credit pricing lives in components/pricing-2026/site-agents-data.ts,
// and FAQ copy lives in components/pricing-2026/faq-data.ts.

import V2Root from "@/components/new-home-stack-4-dec-v2/V2Root";
import V2Nav from "@/components/new-home-stack-4-dec-v2/nav/V2Nav";
import Footer from "@/components/new-home-stack-4-dec-v2/sections/Footer";
import IntercomButton from "@/components/home/IntercomButton";
import PricingTiers from "@/components/pricing-2026/PricingTiers";
import SiteAgentsSection from "@/components/pricing-2026/SiteAgentsSection";
import PricingComparisonTable from "@/components/pricing-2026/PricingComparisonTable";
import PricingFaq from "@/components/pricing-2026/PricingFaq";
import {
  SITE_AGENTS_AVAILABILITY,
  SITE_AGENTS_CAPABILITIES_SENTENCE,
  SITE_AGENTS_NAME,
  SITE_AGENTS_PRICE_LABEL,
  SITE_AGENTS_PRICE_USD,
} from "@/components/pricing-2026/site-agents-data";
import { PRICING_FAQ_ITEMS } from "@/components/pricing-2026/faq-data";
import { BillingProvider } from "@/components/pricing/BillingContext";
import { TIERS } from "@/components/pricing/pricing-data";
import { buildPageMetadata } from "@/app/_seo/page-metadata";
import { PAGE_OG_IMAGES } from "@/app/_seo/og-images";
import { JsonLd } from "@/app/_seo/JsonLd";
import { PageJsonLd } from "@/app/_seo/PageJsonLd";
import {
  ORG_ID,
  SITE_URL,
  buildBreadcrumbList,
  buildFaqPageSchema,
} from "@/app/_seo/schema";

export const revalidate = 60;

const PAGE_TITLE = "Pricing: Simple Seat & Page Credit Pricing | Superflow";
const PAGE_DESCRIPTION = `Simple pricing. Pay per team seat with unlimited free guests, and pay only for AI pages scanned (${SITE_AGENTS_PRICE_LABEL}, 1 credit = 1 page).`;

/**
 * Images for the two Product nodes below.
 *
 * `image` is REQUIRED on Product: without it Search Console reports the item
 * invalid and drops it from rich results entirely. Google also asks for more
 * than one aspect ratio, so this is the wide card and the square mark rather
 * than either alone.
 *
 * `/brand/logo.png` is the square one on purpose, not `/logo.png`: the brand
 * file carries an opaque background plate and literal hex fills, built for
 * renderers outside this site (see README.md).
 *
 * Absolute URLs, because a consumer of this JSON-LD has no base to resolve a
 * relative path against.
 */
const PRODUCT_IMAGES = [
  `${SITE_URL}${PAGE_OG_IMAGES.pricing}`, // 1200x630
  `${SITE_URL}/brand/logo.png`, // 512x512
];

// Only tiers with published numeric prices qualify as Product offers.
// Enterprise remains visible in the pricing cards as a custom quote.
const PRICING_PRODUCT_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Superflow",
  description:
    "Superflow plans: Starter (free), Growth, Scale, and Enterprise. Pay per team seat with unlimited free guests, plus included monthly AI page credits.",
  brand: { "@id": ORG_ID },
  image: PRODUCT_IMAGES,
  url: `${SITE_URL}/pricing`,
  offers: TIERS.filter((tier) => !tier.customPrice).map((tier) => {
    const offerUrl = tier.cta.href.startsWith("http")
      ? tier.cta.href
      : `${SITE_URL}${tier.cta.href}`;
    return {
      "@type": "Offer",
      name: tier.name,
      url: offerUrl,
      price: tier.annualPrice,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: tier.annualPrice,
        priceCurrency: "USD",
        unitText:
          tier.monthlyPrice === "0"
            ? "free forever"
            : "per seat per month, billed yearly",
      },
    };
  }),
};

// Separate Product schema for AI page credits ($0.20 per page scanned,
// 1 credit = 1 page), sourced from components/pricing-2026/site-agents-data.ts.
const SITE_AGENTS_PRODUCT_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: `Superflow ${SITE_AGENTS_NAME}`,
  description: `${SITE_AGENTS_NAME} in Superflow at ${SITE_AGENTS_PRICE_LABEL} (1 credit = 1 page scanned). ${SITE_AGENTS_AVAILABILITY} Includes ${SITE_AGENTS_CAPABILITIES_SENTENCE}.`,
  brand: { "@id": ORG_ID },
  image: PRODUCT_IMAGES,
  url: `${SITE_URL}/pricing`,
  offers: [
    {
      "@type": "Offer",
      name: SITE_AGENTS_NAME,
      url: `${SITE_URL}/pricing`,
      price: SITE_AGENTS_PRICE_USD,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: SITE_AGENTS_PRICE_USD,
        priceCurrency: "USD",
        unitText: "per page scanned",
      },
    },
  ],
};

const PRICING_BREADCRUMB = buildBreadcrumbList([
  { name: "Home", url: SITE_URL },
  { name: "Pricing", url: `${SITE_URL}/pricing` },
]);

const PRICING_FAQ_SCHEMA = buildFaqPageSchema(PRICING_FAQ_ITEMS);

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/pricing",
  ogImage: PAGE_OG_IMAGES.pricing,
  noBrandSuffix: true,
});

export default function PricingPage() {
  return (
    <V2Root>
      {/* Breadcrumb emitted by the hand-rolled PRICING_BREADCRUMB block
          below, so PageJsonLd is called without a trail to avoid a
          duplicate BreadcrumbList. */}
      <PageJsonLd
        name={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        path="/pricing"
      />
      <JsonLd id="ld-pricing-product" data={PRICING_PRODUCT_SCHEMA} />
      <JsonLd id="ld-pricing-site-agents" data={SITE_AGENTS_PRODUCT_SCHEMA} />
      <JsonLd id="ld-pricing-faq" data={PRICING_FAQ_SCHEMA} />
      <JsonLd id="ld-pricing-breadcrumb" data={PRICING_BREADCRUMB} />

      <V2Nav />
      <main>
        <BillingProvider>
          <PricingTiers />
          <SiteAgentsSection />
          <PricingComparisonTable />
          <PricingFaq items={PRICING_FAQ_ITEMS} />
        </BillingProvider>
      </main>
      <Footer />
      <IntercomButton />
    </V2Root>
  );
}
