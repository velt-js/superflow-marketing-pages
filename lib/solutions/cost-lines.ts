// Cost lines for the solutions "What it costs" section (spec S7).
//
// Every number comes from the pricing source of truth the /pricing page
// renders - components/pricing-2026/site-agents-data.ts for AI page credits
// and components/pricing/pricing-data.ts for seats - and is filled into the
// line templates at render time. Nothing here types a price.
// `fillCostTokens` is a pure string helper with no imports of its own, so a
// test can check the interpolation without the pricing modules.

import {
  AI_CREDITS_INCLUDED,
  CARE_SITES_INCLUDED,
  SITE_AGENTS_PRICE_LABEL,
} from "@/components/pricing-2026/site-agents-data";
import { TIERS } from "@/components/pricing/pricing-data";

/** A token value. Rendered with `String()`. */
export type CostTokenValue = string | number;

/** Token name to value, e.g. `{ growthCreditsIncluded: 50 }`. */
export type CostTokens = Readonly<Record<string, CostTokenValue>>;

/**
 * The default three lines. Tokens in braces are filled by
 * {@link buildCostLines}. A page's `cost` field can override the templates
 * and use the same tokens.
 */
export const DEFAULT_COST_LINES: readonly string[] = [
  "AI page scans are {fullMonitoringPrice} (1 credit = 1 page), with {growthCreditsIncluded} credits/month included on Growth and {scaleCreditsIncluded} on Scale.",
  "Paid seats start at ${growthSeatPrice} a month, billed yearly. Guest reviewers and unchanged pages are free.",
  `Start free with ${AI_CREDITS_INCLUDED.starter} AI page credits on us.`,
];

/** Matches `{tokenName}` placeholders. */
const TOKEN_PATTERN = /\{([A-Za-z0-9_]+)\}/g;

/**
 * Fill `{token}` placeholders in a template from a token map. A token with no
 * value is left as written, so a typo shows up in review instead of going
 * blank. Pure: no imports, no side effects.
 *
 * @param template - A line with `{token}` placeholders.
 * @param tokens - Token name to value.
 * @returns The line with every known token filled.
 */
export function fillCostTokens(template: string, tokens: CostTokens): string {
  try {
    return template.replace(TOKEN_PATTERN, (match, key: string) => {
      const value = tokens?.[key];
      return value === undefined || value === null ? match : String(value);
    });
  } catch {
    return template;
  }
}

/**
 * Build the token map from the pricing constants. Only tokens with a real
 * value are set, so a missing constant leaves its placeholder visible.
 *
 * @returns The tokens the cost lines can use.
 */
export function getCostTokens(): CostTokens {
  try {
    const tokens: Record<string, CostTokenValue> = {};
    tokens.fullMonitoringPrice = SITE_AGENTS_PRICE_LABEL;
    tokens.growthSitesIncluded = CARE_SITES_INCLUDED.growth;
    tokens.scaleSitesIncluded = CARE_SITES_INCLUDED.scale;
    tokens.starterCreditsIncluded = AI_CREDITS_INCLUDED.starter;
    tokens.growthCreditsIncluded = AI_CREDITS_INCLUDED.growth;
    tokens.scaleCreditsIncluded = AI_CREDITS_INCLUDED.scale;
    const growth = TIERS.find((tier) => tier.id === "growth");
    if (growth?.annualPrice) {
      tokens.growthSeatPrice = growth.annualPrice;
    }
    return tokens;
  } catch {
    return {};
  }
}

/**
 * The cost lines for a page: the page's own templates when it sets `cost`,
 * else the defaults, with every token filled from the pricing data.
 *
 * @param overrides - Optional per-page templates (the `cost` field).
 * @returns The lines to render, in order.
 */
export function buildCostLines(overrides?: readonly string[] | null): string[] {
  try {
    const templates =
      overrides && overrides.length > 0 ? overrides : DEFAULT_COST_LINES;
    const tokens = getCostTokens();
    return templates
      .filter(
        (line): line is string =>
          typeof line === "string" && line.trim().length > 0,
      )
      .map((line) => fillCostTokens(line, tokens));
  } catch {
    return [];
  }
}
