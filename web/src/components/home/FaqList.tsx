"use client";

import { useState } from "react";
import { ChevronIcon } from "@/components/ui/icons";
import type { Question } from "@/data/faq";
import styles from "./Faq.module.css";

interface FaqListProps {
  items: Question[];
  /** How many questions show before "More questions" is pressed. */
  first: number;
}

/** Questions as native disclosure rows. With JavaScript off, every question is listed. */
export function FaqList({ items, first }: FaqListProps) {
  const [all, setAll] = useState(false);

  return (
    <div>
      <div className={all ? `${styles.list} ${styles.open}` : styles.list}>
        {items.map((item, i) => (
          <details key={item.q} className={i >= first ? `${styles.item} ${styles.extra}` : styles.item}>
            <summary>
              <span>{item.q}</span>
              <ChevronIcon />
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
      {!all && items.length > first ? (
        <button type="button" className={`tlink quiet ${styles.more}`} onClick={() => setAll(true)}>
          More questions
        </button>
      ) : null}
    </div>
  );
}
