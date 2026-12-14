"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

interface RevealProps {
  as?: ElementType;
  className?: string;
  /** Milliseconds to wait, for a gentle stagger inside one group. */
  delay?: number;
  /** For decoration that screen readers should skip. */
  "aria-hidden"?: boolean;
  children: ReactNode;
}

/** Fades its content up once, the first time it scrolls into view. */
export function Reveal({ as: Tag = "div", className, delay = 0, "aria-hidden": ariaHidden, children }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} aria-hidden={ariaHidden} className={["reveal", className].filter(Boolean).join(" ")} style={delay ? { ["--delay" as string]: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  );
}
