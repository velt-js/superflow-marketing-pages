// Words and figures for the v2 testimonials section.
//
// The top strip highlights verified platform proof (reviews, built-in agents,
// free guest seats, and Enterprise uptime SLA) so it never duplicates
// Wonderist's case-study stats shown on the featured story card right below.
//
// The people's photos and job titles come from lib/testimonials.ts, the site's
// testimonial data module, matched by name, so nothing about a person is typed
// twice.

import { TESTIMONIALS as SITE_TESTIMONIALS } from "@/lib/testimonials";
import { SIGNUP_URL } from "@/lib/use-case-types";

/** "Real teams. / Real hours back." */
export const TESTIMONIALS_HEADING_LINES = ["Real teams.", "Real hours back."] as const;

export type AgencyMetric = { id: string; value: string; label: string };

export const AGENCY_METRICS: readonly AgencyMetric[] = [
  { id: "reviews", value: "15,000+", label: "live website reviews across agencies and web teams" },
  { id: "agents", value: "13 agents", label: "built in, 7 on the first scan" },
  { id: "guests", value: "Unlimited", label: "free guest seats on every plan" },
  { id: "uptime", value: "99.999%", label: "Enterprise uptime SLA" },
];

export const TESTIMONIALS_CTAS = {
  secondary: { label: "Book a demo", href: "/book-demo" },
  primary: { label: "Start free", href: SIGNUP_URL },
} as const;

export type QuoteStat = { value: string; label: string };

/** One testimonial card. */
export type StackQuote = {
  id: string;
  company: string;
  /** The quote, the largest type on its card. */
  quote: string;
  /** Supporting line under the quote (the featured story only). */
  body?: string;
  stats?: readonly QuoteStat[];
  /** Who said it; the company for the featured story. */
  name: string;
  /** Job title and company, as a mono label. None for a company story. */
  role?: string;
  photo: string;
  /** Where the photo's subject sits, for object-position. */
  photoFocus?: string;
};

/** Job title for a named person, from lib/testimonials.ts. */
function roleFor(name: string, company: string): string {
  try {
    return SITE_TESTIMONIALS.find((person) => person.name === name)?.role ?? `@${company}`;
  } catch {
    return `@${company}`;
  }
}

/** Photo for a named person, from lib/testimonials.ts. */
function photoFor(name: string, fallback: string): string {
  try {
    return SITE_TESTIMONIALS.find((person) => person.name === name)?.avatar ?? fallback;
  } catch {
    return fallback;
  }
}

const FEATURED_PHOTO = "/images/home-2026/testimonial/featured-wonderist.png";

export const STACK_QUOTES: readonly StackQuote[] = [
  {
    id: "wonderist",
    company: "Wonderist",
    quote: "47 hours back a month, every month",
    body: "Wonderist runs every client site through Superflow before it ships. Their senior designers stopped doing first-pass QA by hand.",
    stats: [
      { value: "47 hours", label: "saved each month" },
      { value: "3 fewer", label: "feedback rounds" },
      { value: "3 days", label: "to client approval" },
    ],
    name: "Wonderist",
    photo: FEATURED_PHOTO,
    photoFocus: "62% 28%",
  },
  {
    id: "writesonic",
    company: "Writesonic",
    quote: "Empowers non-tech users like me.",
    name: "Manvi Agarwal",
    role: roleFor("Manvi Agarwal", "Writesonic"),
    photo: photoFor("Manvi Agarwal", FEATURED_PHOTO),
  },
  {
    id: "headway",
    company: "Headway",
    quote: "Everybody has loved how easy it is to get started.",
    name: "Riley Hennigh",
    role: roleFor("Riley Hennigh", "Headway"),
    photo: photoFor("Riley Hennigh", FEATURED_PHOTO),
  },
  {
    id: "harvey",
    company: "Harvey",
    quote: "Clear, Simple & Saves time for everyone involved.",
    name: "Simon Smallchua",
    role: roleFor("Simon Smallchua", "Harvey"),
    photo: photoFor("Simon Smallchua", FEATURED_PHOTO),
  },
];
