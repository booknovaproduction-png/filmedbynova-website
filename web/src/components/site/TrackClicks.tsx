"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/**
 * Reports a click on anything marked with data-track, so links and buttons can be
 * measured by adding an attribute instead of a handler. data-label names the thing clicked.
 */
export function TrackClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-track]") : null;
      if (!el) return;
      track(el.dataset.track ?? "click", { label: el.dataset.label ?? (el.textContent ?? "").trim().slice(0, 60) });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
