"use client";

import Image from "next/image";
import { PillButton } from "@/components/new-home-stack-4-dec-v2/primitives";
import { FAQ_CONTACT_AVATAR, FAQ_CONTACT_CTA } from "./faq.content";
import s from "./Faq.module.css";

type IntercomFn = (action: string) => void;
type WindowWithIntercom = Window & { Intercom?: IntercomFn };

/**
 * Opens the Intercom messenger, as the shared FaqSection's contact button
 * does. The widget loads site-wide with its default launcher hidden.
 */
function openMessenger() {
  try {
    const intercom = (window as WindowWithIntercom).Intercom;
    if (typeof intercom === "function") intercom("show");
  } catch (error) {
    console.error("Intercom show failed:", error);
  }
}

/** The "Contact us" pill, with the support person's photo in it. */
export default function FaqContact() {
  try {
    return (
      <PillButton variant="outline" size="sm" onClick={openMessenger} className={s.contactButton}>
        <Image className={s.contactAvatar} src={FAQ_CONTACT_AVATAR} alt="" width={22} height={22} />
        {FAQ_CONTACT_CTA}
      </PillButton>
    );
  } catch {
    return null;
  }
}
