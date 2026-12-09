// Words and figures for the v2 testimonials section.
//
// They are the shared home-2026 TestimonialsSection's, character for
// character, except the hours and days figures: the shared summary says 182
// hours and 4 days, and here it says 47 hours and 3 days to match the
// Wonderist card below it. That component keeps them as unexported constants
// (AGENCY_METRICS, FEATURED_TESTIMONIAL, TESTIMONIALS, the heading and CTA
// labels), so they cannot be imported, and the shared file is not ours to
// change. They are mirrored here instead: if the shared copy changes, change it
// here too, or export it from there and import it here.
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
  { id: "reviews", value: "15,000+", label: "website reviews trained on" },
  { id: "hours", value: "47 Hours", label: "saved monthly at Wonderist" },
  { id: "rounds", value: "3 fewer rounds", label: "of feedback" },
  { id: "days", value: "3 Days", label: "to approval" },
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
      { value: "47 hrs", label: "back every mo" },
      { value: "3 Fewer", label: "Feedback Rounds" },
      { value: "3 Days", label: "to approval" },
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
