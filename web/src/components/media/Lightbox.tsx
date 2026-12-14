"use client";

import { useEffect, useRef } from "react";
import { CloseIcon } from "@/components/ui/icons";
import type { Still } from "@/data/stills";
import styles from "./Lightbox.module.css";

interface LightboxProps {
  stills: Still[];
  /** Which photo is open, or null when the viewer is closed. */
  index: number | null;
  onIndex: (index: number | null) => void;
}

/** Full-screen photo viewer. Arrow keys, the two side buttons or a sideways swipe move between photos. */
export function Lightbox({ stills, index, onIndex }: LightboxProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const touch = useRef<number | null>(null);
  const still = index === null ? undefined : stills[index];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (still && !d.open) d.showModal();
    if (!still && d.open) d.close();
  }, [still]);

  const step = (by: number) => {
    if (index === null) return;
    onIndex((index + by + stills.length) % stills.length);
  };

  return (
    <dialog
      ref={ref}
      className={styles.box}
      aria-label="Photo viewer"
      onClose={() => onIndex(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onIndex(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onTouchStart={(e) => {
        touch.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touch.current;
        const end = e.changedTouches[0]?.clientX;
        touch.current = null;
        if (start === null || end === undefined || Math.abs(end - start) < 48) return;
        step(end < start ? 1 : -1);
      }}
    >
      {still ? (
        <>
          <figure className={styles.figure}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={still.id} src={still.full} alt={still.alt} />
            <figcaption>
              {still.alt}
              <span>
                {(index ?? 0) + 1} of {stills.length}
              </span>
            </figcaption>
          </figure>
          <button type="button" className={`${styles.btn} ${styles.close}`} onClick={() => onIndex(null)} aria-label="Close photo">
            <CloseIcon />
          </button>
          <button type="button" className={`${styles.btn} ${styles.prev}`} onClick={() => step(-1)} aria-label="Previous photo">
            ‹
          </button>
          <button type="button" className={`${styles.btn} ${styles.next}`} onClick={() => step(1)} aria-label="Next photo">
            ›
          </button>
        </>
      ) : null}
    </dialog>
  );
}
