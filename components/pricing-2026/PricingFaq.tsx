"use client";

// Quiet Zen FAQ accordion for /pricing. All items start collapsed and toggle
// independently with accessible aria-expanded and aria-controls attributes.

import { useId, useState } from "react";
import type { FaqItem } from "@/components/home-2026/faq-data";
import styles from "./PricingFaq.module.css";

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={open ? `${styles.chevron} ${styles.chevronOpen}` : styles.chevron}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function PricingFaq({ items }: { items: FaqItem[] }) {
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set());
  const baseId = useId();

  try {
    if (!items || items.length === 0) {
      return null;
    }

    function toggleItem(index: number) {
      setOpenIndices((previous) => {
        const next = new Set(previous);
        if (next.has(index)) {
          next.delete(index);
        } else {
          next.add(index);
        }
        return next;
      });
    }

    return (
      <section
        id="faq"
        className={styles.section}
        data-section="pricing-faq"
        aria-labelledby={`${baseId}-heading`}
      >
        <div className={styles.inner}>
          <h2 id={`${baseId}-heading`} className={styles.heading}>
            Questions
          </h2>

          <div className={styles.list}>
            {items.map((item, index) => {
              const isOpen = openIndices.has(index);
              const buttonId = `${baseId}-btn-${index}`;
              const bodyId = `${baseId}-body-${index}`;

              return (
                <div key={item.question} className={styles.item}>
                  <h3 className={styles.questionHeading}>
                    <button
                      type="button"
                      id={buttonId}
                      className={styles.trigger}
                      aria-expanded={isOpen}
                      aria-controls={bodyId}
                      onClick={() => toggleItem(index)}
                    >
                      <span>{item.question}</span>
                      <ChevronIcon open={isOpen} />
                    </button>
                  </h3>
                  <div
                    id={bodyId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isOpen}
                    className={styles.answer}
                  >
                    {item.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
