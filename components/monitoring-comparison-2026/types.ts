// Content shape for the monitoring comparison pages ("Superflow vs X" for
// tools that watch live client sites). One page object describes the
// competitor only. The Superflow side of every row lives in
// superflow-facts.ts and is shared by all pages.
//
// Everything a page object carries is optional-safe: a row with no cell
// renders "Not stated on their site", and a section with no rows does not
// render.

/**
 * What a vendor's own site says about one row.
 * - yes: the vendor's site says it does this.
 * - partial: part of it, some plans only, or an add-on. The note says which.
 * - no: the vendor's site says it does not, or its full plan list leaves it out.
 * - unknown: not stated on the pages read. The default when in doubt.
 */
export type CellState = "yes" | "partial" | "no" | "unknown";

/** One fact cell: a state, a short note, and numbered sources. */
export type Cell = {
  state: CellState;
  /** One short line. Plain words. */
  note?: string;
  /** Source numbers, matching `sources[].n` on the page object. */
  sources?: number[];
};

/** Every row id from the shared contract that the layout renders. */
export type RowId =
  // setup
  | "setup_how"
  | "setup_install"
  // coverage: is the site up?
  | "uptime"
  | "ssl_expiry"
  | "domain_expiry"
  // coverage: is each page right?
  | "broken_links"
  | "spelling"
  | "accessibility"
  | "seo"
  | "ai_visibility"
  | "performance"
  | "mobile_layout"
  | "images"
  | "consistency"
  | "custom_rules"
  | "security"
  | "privacy_compliance"
  // coverage: did something change?
  | "change_detection"
  | "visual_compare"
  | "deploy_checks"
  // cadence
  | "schedule"
  | "triggers"
  // scope
  | "whole_site"
  | "page_limits"
  | "behind_login"
  // output
  | "score"
  | "issue_detail"
  | "history"
  // alerts
  | "alert_channels"
  | "alert_rules"
  // client reporting
  | "client_report"
  | "white_label"
  | "report_schedule"
  | "report_formats"
  | "status_page"
  // agency, ai, integrations
  | "multi_site"
  | "ai_use"
  | "integrations";

/** One slot on the shared cadence scale. */
export type SlotId =
  | "continuous"
  | "minutes"
  | "hourly"
  | "daily"
  | "weekly"
  | "deploy"
  | "change"
  | "manual";

/** How often a product looks, as slots on the shared scale plus one line. */
export type Cadence = {
  /** The slots this product supports. */
  slots?: SlotId[];
  /** One or two sentences under the lane. */
  detail?: string;
  /** Optional short line for a single slot, shown under the lane. */
  slotNotes?: Partial<Record<SlotId, string>>;
  sources?: number[];
};

/** One competitor plan, written the way the vendor's price page shows it. */
export type CompetitorPlan = {
  name: string;
  /** The price as shown, in the vendor's own currency, e.g. "€49" or "Free". */
  price: string;
  /** Billing period as shown, e.g. "per month, billed yearly". */
  period?: string;
  includes?: string[];
};

export type CompetitorPricing = {
  /** False when the vendor shows no price list. */
  publicPricing: boolean;
  /** One or two sentences on how the vendor charges. */
  summary?: string;
  /** Shortest honest "starts at" line for the At a glance table. */
  startingPrice?: string;
  plans?: CompetitorPlan[];
  /** The unit the buyer pays for (site, page, monitor, seat, check). */
  meteredOn?: string;
  /** Free plan or free trial, and its limits. */
  freeTier?: string;
  /** Annual contract, sales call or demo required. */
  contract?: string;
  sources?: number[];
};

export type Strength = {
  text: string;
  sources?: number[];
};

export type ComparisonFaq = {
  question: string;
  answer: string;
};

export type ComparisonSource = {
  /** The number cells link to. */
  n: number;
  /** The page title as the vendor wrote it. */
  title: string;
  url: string;
  /** The date this page was read, e.g. "21 Dec 2026". */
  checkedOn?: string;
};

export type Competitor = {
  name: string;
  url?: string;
  /** What kind of tool it is, in a few words, e.g. "uptime monitor". */
  kind?: string;
};

/** One monitoring comparison page. */
export type MonitoringComparisonPage = {
  slug: string;
  competitor: Competitor;
  /** The date the competitor facts were checked, e.g. "21 Dec 2026". */
  checkedOn?: string;
  /** True for layout samples. Shows the placeholder banner. */
  sample?: boolean;
  hero?: {
    kicker?: string;
    summary?: string;
    pickSuperflow?: string[];
    pickCompetitor?: string[];
  };
  /** The competitor's side of every row. A missing row reads as unknown. */
  rows?: Partial<Record<RowId, Cell>>;
  cadence?: Cadence;
  alertChannels?: string[];
  pricing?: CompetitorPricing;
  strengths?: Strength[];
  faq?: ComparisonFaq[];
  sources?: ComparisonSource[];
};
