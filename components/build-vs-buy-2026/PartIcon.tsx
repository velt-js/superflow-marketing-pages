import type { ReactNode } from "react";

/**
 * One line icon for each part of a production QA run, keyed by the part's id
 * in ./content.ts, plus the icons for the "when you should build it" cards
 * and the two marks a part card uses for its lines ("build" and "covered").
 * 24px grid, 1.6px round strokes, drawn in the current color.
 */
const PATHS: Readonly<Record<string, ReactNode>> = {
  /* The checks */
  checks: (
    <>
      <path d="M10 6h10M10 12h10M10 18h10" />
      <path d="M3.5 6l1.2 1.2L7 4.9M3.5 12l1.2 1.2L7 10.9M3.5 18l1.2 1.2L7 16.9" />
    </>
  ),
  rendered: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M6.5 6.5h.01M9.5 6.5h.01" />
    </>
  ),
  rules: (
    <>
      <path d="M4 20h4L19 9l-4-4L4 16v4z" />
      <path d="M13 7l4 4" />
    </>
  ),

  /* The infrastructure */
  fleet: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  discovery: (
    <>
      <rect x="9" y="3" width="6" height="5" rx="1" />
      <rect x="2.5" y="16" width="5" height="5" rx="1" />
      <rect x="9.5" y="16" width="5" height="5" rx="1" />
      <rect x="16.5" y="16" width="5" height="5" rx="1" />
      <path d="M12 8v8M5 16v-3h14v3" />
    </>
  ),
  access: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3M12 14.5v2" />
    </>
  ),
  triggers: <path d="M13 3L5 13.5h6L10 21l9-11h-6.5L13 3z" />,
  tokens: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M14.8 9.2c-.5-.8-1.6-1.3-2.8-1.3-1.6 0-2.8.8-2.8 2s1.2 1.7 2.8 2.1 2.8.9 2.8 2.1-1.2 2-2.8 2c-1.2 0-2.3-.5-2.8-1.3M12 6.3v1.6M12 16.1v1.6" />
    </>
  ),
  changes: (
    <>
      <path d="M4 8h13M14 5l3 3-3 3" />
      <path d="M20 16H7M10 13l-3 3 3 3" />
    </>
  ),
  queue: (
    <>
      <path d="M12 4l8 4-8 4-8-4 8-4z" />
      <path d="M4 12l8 4 8-4M4 16l8 4 8-4" />
    </>
  ),

  /* The upkeep */
  noise: <path d="M4 5h16l-6 7.5V18l-4 2v-7.5L4 5z" />,
  tuning: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  confirm: (
    <>
      <path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4" />
      <path d="M9 12.2l2 2 4-4.2" />
    </>
  ),

  /* The product around it */
  triage: (
    <>
      <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <path d="M8 9h8M8 12h5" />
    </>
  ),
  reports: (
    <>
      <path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </>
  ),
  history: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  handoff: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M7 10l3 2.5L7 15M12.5 15H17" />
    </>
  ),
  security: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),

  /* The "when you should build it" cards, keyed by the case id with a "case-" prefix */
  "case-product": (
    <>
      <path d="M4 9l1.5-5h13L20 9" />
      <path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9" />
      <path d="M5.5 12.5V20h13v-7.5M10 20v-4h4v4" />
    </>
  ),
  "case-small": (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
  "case-private": (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
    </>
  ),
  "case-both": (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.700l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.700l1-1" />
    </>
  ),

  /* Line marks */
  build: <path d="M15 4.5a4.5 4.5 0 0 0-5.3 5.9L4 16.1 7.9 20l5.7-5.7A4.5 4.5 0 0 0 19.5 9l-2.9 2.9-3.5-3.5L15 4.5z" />,
  covered: <path d="M5 12.5l4.5 4.5L19 7" />,
};

export type PartIconProps = {
  /** A part id from ./content.ts, a "case-" id, or "build" / "covered" for the line marks. */
  name: string;
  /** Rendered width and height in px. */
  size?: number;
  className?: string;
};

/** Decorative: the text beside it always says the same thing. */
export default function PartIcon({ name, size = 20, className }: PartIconProps) {
  try {
    const paths = PATHS[name];
    if (!paths) return null;
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {paths}
      </svg>
    );
  } catch {
    return null;
  }
}
