// Short labels for the v2 "At handoff" picture. Every sentence of the section
// comes from components/new-home-stack-4-dec/content.ts; this file only holds
// the words drawn inside the picture (a cursor tag, a button) and the
// picture's text alternative, which is built from the shared copy.
//
// House rules: short plain words, one idea per sentence, no dashes.

import {
  HANDOFF_APPROVED_AT,
  HANDOFF_CLIENT_COMMENT,
  SAMPLE_CLIENT,
  SAMPLE_CLIENT_PERSON,
  SAMPLE_SITE,
} from "@/components/new-home-stack-4-dec/content";

/** Tag on the client's cursor, like a design tool's "Client" cursor. */
export const CLIENT_TAG = "Client";

/** The page the client approves in the picture. */
export const APPROVED_PAGE = "Home";

/** The approve button, before and after the click. */
export const APPROVE_LABEL = "Approve";
export const APPROVED_LABEL = "Approved";

/** The record line under the approval. */
export const APPROVED_BY = `Approved by ${SAMPLE_CLIENT_PERSON}`;

/** The client's initials, for the comment avatar, the pin and the record. */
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

/** What the picture shows, for screen readers. */
export const HANDOFF_PICTURE_LABEL = `${SAMPLE_CLIENT_PERSON} from ${SAMPLE_CLIENT} clicks the button on ${SAMPLE_SITE} and asks: ${HANDOFF_CLIENT_COMMENT} Next, the client approves the ${APPROVED_PAGE} page. The record reads: ${APPROVED_BY}, ${HANDOFF_APPROVED_AT}.`;
