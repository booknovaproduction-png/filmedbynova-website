"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { visitorSource } from "@/lib/web3forms";
import { BookingFlow } from "./BookingFlow";
import type { BookingIntent } from "./BookingProvider";
import { BOOK_EVENT } from "./flow";
import styles from "./BookingSheet.module.css";

export interface BookingSheetProps {
  open: boolean;
  intent: BookingIntent;
  /** Goes up by one every time the sheet is opened, so the flow can pick up the new intent. */
  run: number;
  onClose: () => void;
}

interface Pull {
  y: number;
  t: number;
  dy: number;
}

const PHONE = "(max-width: 699.98px)";

/**
 * The booking flow in a dialog over the page: a bottom sheet on phones, a centred panel on larger screens.
 * Esc, the close button, a tap outside and (on a phone) a pull down all close it. Nothing typed is lost.
 */
export function BookingSheet({ open, intent, run, onClose }: BookingSheetProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const headingId = useId();
  // What the flow inside was last asked to show. It is only mounted once the sheet has really opened.
  const [shown, setShown] = useState<{ run: number; intent: BookingIntent } | null>(null);
  const pull = useRef<Pull | null>(null);
  const pressedOutside = useRef(false);
  const scrollWas = useRef<{ overflow: string; gutter: string } | null>(null);

  // Every enquiry says how the visitor found the studio, so note it on the first page they open.
  useEffect(() => {
    visitorSource();
  }, []);

  const lockScroll = () => {
    const root = document.documentElement;
    if (scrollWas.current) return;
    scrollWas.current = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    // Keep the scrollbar's space so the page behind does not shift sideways.
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
  };
  const unlockScroll = () => {
    const was = scrollWas.current;
    if (!was) return;
    scrollWas.current = null;
    document.documentElement.style.overflow = was.overflow;
    document.documentElement.style.scrollbarGutter = was.gutter;
  };
  useEffect(() => unlockScroll, []);

  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!open) {
      if (d.open) d.close();
      return;
    }
    // The booking page already shows the flow. Hand the request to it instead of covering it.
    if (document.querySelector('[data-booking-flow="page"]')) {
      window.dispatchEvent(new CustomEvent<BookingIntent>(BOOK_EVENT, { detail: intent }));
      onClose();
      return;
    }
    setShown({ run, intent });
    if (!d.open) {
      d.showModal();
      lockScroll();
    }
    // `intent` and `onClose` belong to this opening. `run` changes with each one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, run]);

  const close = () => ref.current?.close();

  const endPull = () => {
    const d = ref.current;
    const p = pull.current;
    pull.current = null;
    if (!d || !p) return;
    const fast = p.dy > 40 && p.dy / Math.max(performance.now() - p.t, 1) > 0.6;
    d.style.transition = "";
    if (p.dy > 120 || fast) {
      d.style.transform = "translateY(100%)";
      window.setTimeout(() => {
        d.close();
        d.style.transform = "";
      }, 260);
    } else {
      d.style.transform = "";
    }
  };

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-labelledby={headingId}
      onClose={() => {
        unlockScroll();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutside.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // Only a press that starts and ends on the backdrop closes the sheet.
        if (e.target === e.currentTarget && pressedOutside.current) close();
      }}
      onTouchStart={(e) => {
        // On a phone the sheet can be pulled down by its top bar, like any system sheet.
        const el = e.target instanceof Element ? e.target : null;
        const touch = e.touches[0];
        if (!el || !touch || !el.closest("[data-flow-top]") || el.closest("button") || !window.matchMedia(PHONE).matches) return;
        pull.current = { y: touch.clientY, t: performance.now(), dy: 0 };
        e.currentTarget.style.transition = "none";
      }}
      onTouchMove={(e) => {
        const p = pull.current;
        const touch = e.touches[0];
        if (!p || !touch) return;
        p.dy = Math.max(0, touch.clientY - p.y);
        e.currentTarget.style.transform = `translateY(${p.dy}px)`;
      }}
      onTouchEnd={endPull}
      onTouchCancel={endPull}
    >
      {shown ? <BookingFlow variant="sheet" intent={shown.intent} run={shown.run} onClose={close} headingId={headingId} /> : null}
    </dialog>
  );
}
