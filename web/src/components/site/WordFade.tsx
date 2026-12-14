"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Where on the screen a line starts to light up and where it is fully lit, as shares of the screen height. */
const START = 0.94;
const END = 0.52;

/**
 * Lights the words of every <Words> line as it scrolls up the screen, by setting --p from 0 to 1 on it.
 * A line that has been lit stays lit. With Reduce Motion on this does nothing and the words are simply lit.
 */
export function WordFade() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const lines = [...document.querySelectorAll<HTMLElement>("[data-words]")];
    const onScreen = new Set<HTMLElement>();
    const lit = new Map<HTMLElement, number>();
    let frame = 0;

    const set = (el: HTMLElement, p: number) => {
      const best = Math.max(lit.get(el) ?? 0, p);
      lit.set(el, best);
      el.style.setProperty("--p", best.toFixed(3));
    };

    const paint = () => {
      frame = 0;
      const vh = window.innerHeight;
      const room = document.documentElement.scrollHeight - vh - window.scrollY;
      for (const el of onScreen) {
        const top = el.getBoundingClientRect().top;
        const start = vh * START;
        // Near the foot of the page a line may never climb to the usual finish, so it finishes where it will stop.
        const end = Math.min(start - 1, Math.max(vh * END, top - room));
        set(el, Math.min(1, Math.max(0, (start - top) / (start - end))));
      }
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) onScreen.add(el);
          else {
            onScreen.delete(el);
            set(el, entry.boundingClientRect.top < 0 ? 1 : 0);
          }
        }
        queue();
      },
      { rootMargin: "10% 0px 10% 0px" },
    );
    lines.forEach((el) => io.observe(el));
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
      lines.forEach((el) => el.style.removeProperty("--p"));
    };
  }, [path]);

  return null;
}
