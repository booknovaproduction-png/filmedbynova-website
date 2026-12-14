"use client";

import { useState } from "react";
import type { Still } from "@/data/stills";
import { track } from "@/lib/track";
import { Lightbox } from "./Lightbox";
import styles from "./Stills.module.css";

interface StillsProps {
  stills: Still[];
  /** "row" scrolls sideways with the finger or trackpad. "grid" wraps. */
  layout?: "row" | "grid";
  /** Accessible name for the group, such as "Event photos". */
  label: string;
}

/** A set of photos. Tapping one opens it large in the photo viewer. */
export function Stills({ stills, layout = "row", label }: StillsProps) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <ul className={layout === "row" ? styles.row : styles.grid} aria-label={label} tabIndex={layout === "row" ? 0 : undefined}>
        {stills.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              className={styles.still}
              onClick={() => {
                setOpen(i);
                track("photo_open", { label: s.alt });
              }}
              aria-label={`Open photo: ${s.alt}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.thumb} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" draggable={false} />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox stills={stills} index={open} onIndex={setOpen} />
    </>
  );
}
