"use client";

import { useId, useState } from "react";
import { RevealGroup } from "@/components/new-home-stack-4-dec-v2/primitives";
import s from "./Faq.module.css";

export type FaqEntry = { question: string; answer: string };

/**
 * The questions as large rows split by 1px dotted rules. Each question is a
 * button (aria-expanded, aria-controls) inside an h3; its answer is a labelled
 * region below it. One open at a time, the first open to start, as in the
 * shared FaqSection.
 *
 * Opening and closing take 220ms on an ease-out curve. The panel animates
 * grid-template-rows from 0fr to 1fr, the one layout animation the motion
 * rules allow for an accordion, since its height is unknown until measured.
 * A closed answer is `visibility: hidden` once collapsed, so neither Tab nor a
 * screen reader reaches it.
 */
export default function FaqAccordion({ items }: { items: readonly FaqEntry[] }) {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(0);

  try {
    return (
      <RevealGroup as="ul" variant="fade" stagger={60} maxDelay={300} className={s.list}>
        {items.map((item, index) => {
          const isOpen = open === index;
          const triggerId = `${baseId}-q-${index}`;
          const panelId = `${baseId}-a-${index}`;
          return (
            <li key={item.question} className={s.item} data-open={isOpen ? "true" : "false"}>
              <h3 className={s.questionHeading}>
                <button
                  type="button"
                  id={triggerId}
                  className={s.trigger}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen((current) => (current === index ? null : index))}
                >
                  <span className={s.question}>{item.question}</span>
                  <span className={s.icon} aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                      <path d="M8 2.5v11M2.5 8h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>
              </h3>
              <div id={panelId} role="region" aria-labelledby={triggerId} className={s.panel}>
                <div className={s.panelInner}>
                  <p className={s.answer}>{item.answer}</p>
                </div>
              </div>
            </li>
          );
        })}
      </RevealGroup>
    );
  } catch {
    return null;
  }
}
