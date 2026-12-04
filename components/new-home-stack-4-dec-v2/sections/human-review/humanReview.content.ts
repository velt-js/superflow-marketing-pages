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

/* ------------------------------------------------------------ header */

export const HUMAN_EYEBROW = "Human review";
export const HUMAN_HEADING = "People make the call. From any screen.";
export const HUMAN_HEADER_SUB = "Pin comments to the live site. Clients need no account.";

/* ------------------------------------------------------------- cards */

export const HUMAN_CARDS = {
  tag: { title: "Tag a comment to any element", text: "Select a button or a heading. Pin your comment to it." },
  mobile: { title: "Review on mobile", text: "Open the link on a phone. Tap a spot to comment." },
  guest: { title: "Guest mode for clients", text: "Clients comment from a link. No account or login." },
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
