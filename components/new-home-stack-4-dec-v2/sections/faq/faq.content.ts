// Words for the v2 questions section.
//
// The questions and answers are buildStackFaq(SITE_AGENTS_PRICE_LABEL) from
// v1's content.ts, as before (see ../Faq.tsx). The heading and the contact
// line are the shared home-2026 FaqSection's defaults, character for
// character. That component keeps them as unexported constants (HEADING_TEXT,
// CONTACT_PROMPT, CONTACT_CTA, AVATAR_SRC), so they are mirrored here: if the
// shared copy changes, change it here too, or export it and import it here.

export const FAQ_HEADING = "Frequently Asked Questions";
export const FAQ_CONTACT_PROMPT = "Have Questions? Reach out anytime.";
export const FAQ_CONTACT_CTA = "Contact us";
export const FAQ_CONTACT_AVATAR = "/images/home-2026/faq/emma-avatar.png";
