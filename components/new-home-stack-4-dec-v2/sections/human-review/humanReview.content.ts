// Words for the v2 Human review section, which takes the place of At handoff.
// The sample client, site and comments come from
// components/new-home-stack-4-dec/content.ts, so they cannot drift.
//
// The facts these lines lean on: comments pin to elements on the live site,
// clients review free with no account or login, and the review link opens on
// a phone. Nothing here claims more than that.
//
// House rules: short plain words, active voice, one idea per sentence, no dashes.

import {
  BUSYWORK_PINS,
  HANDOFF_CLIENT_COMMENT,
  SAMPLE_CLIENT,
  SAMPLE_CLIENT_PERSON,
  SAMPLE_SITE,
  type StackCardCopy,
} from "@/components/new-home-stack-4-dec/content";

import type { HeroAudienceId } from "../../content";

/* ------------------------------------------------------------ header */

export const HUMAN_EYEBROW_BY_AUDIENCE: Record<HeroAudienceId, string> = {
  all: "1B. Review with team & clients",
  agencies: "1B. Review with team & clients",
  "web-teams": "1B. Review with your team",
};

export const HUMAN_EYEBROW = HUMAN_EYEBROW_BY_AUDIENCE.all;
export const HUMAN_HEADING = "Then your team and reviewers comment on the page.";
export const HUMAN_HEADER_SUB = "Click any element. Superflow grabs the screenshot.";

/* ------------------------------------------------------------- cards */

export const HUMAN_CARDS = {
  tag: { title: "Click to comment", text: "Your note stays pinned to that element." },
  mobile: { title: "Works on a phone", text: "Tap the page to leave a comment." },
  guest: { title: "No account needed", text: "Type a name and start free." },
} as const satisfies Record<string, StackCardCopy>;

/* ---------------------------------------------------------- pictures */

/**
 * The team pin card 1 shows: the copywriter's note from the busywork
 * section, which sits on a heading. Read from that copy, so it cannot drift.
 */
export const TAG_PIN = BUSYWORK_PINS.find((pin) => pin.who === "Copywriter") ?? {
  by: "team" as const,
  who: "Copywriter",
  text: "Too formal for this client",
};

/** The chip over the selected element, as a design tool names a layer. */
export const TAG_ELEMENT_LABEL = "Heading";

/** The client's comment on the phone: the same question as the handoff story. */
export const MOBILE_COMMENT = HANDOFF_CLIENT_COMMENT;

/** The guest sheet: the field, the button and the line under it. */
export const GUEST_REVIEW_TITLE = `Review ${SAMPLE_SITE}`;
export const GUEST_NAME_LABEL = "Your name";
export const GUEST_JOIN = "Join as guest";
export const GUEST_NO_ACCOUNT = "No account. No login.";
/** The chip beside a guest's name on their comment. */
export const GUEST_TAG = "Guest";
/** What the guest leaves once in. */
export const GUEST_COMMENT = "Love the new photos.";

/** The client's initials, for the avatars and the pin. */
export const CLIENT_INITIALS = (() => {
  try {
    return SAMPLE_CLIENT_PERSON.split(/\s+/)
      .map((part) => part.slice(0, 1))
      .join("")
      .slice(0, 2)
      .toUpperCase();
  } catch {
    return "";
  }
})();

const tagRole = TAG_PIN.who.toLowerCase();

/** What each picture shows, for screen readers. */
export const HUMAN_PICTURE_LABELS = {
  tag: `Your ${tagRole} selects a heading on ${SAMPLE_SITE} and pins a comment to it: ${TAG_PIN.text}.`,
  mobile: `On a phone, ${SAMPLE_CLIENT_PERSON} taps the button on ${SAMPLE_SITE} and asks: ${MOBILE_COMMENT}`,
  guest: `${SAMPLE_CLIENT_PERSON} joins the review as a guest, with no account, and comments: ${GUEST_COMMENT}`,
} as const;

/** The small line under each card: what its picture shows. */
export const HUMAN_CAPTIONS = {
  tag: `Your ${tagRole} flags a heading on ${SAMPLE_SITE}.`,
  mobile: `${SAMPLE_CLIENT_PERSON} comments on a button from a phone.`,
  guest: `${SAMPLE_CLIENT_PERSON} from ${SAMPLE_CLIENT} joins as a guest.`,
} as const;
