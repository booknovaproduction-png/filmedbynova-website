"use client";

import { createContext, useCallback, useContext, useMemo, useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import type { Medium, NeedId } from "@/data/pricing";
import { track } from "@/lib/track";
import { BookingSheet } from "./BookingSheet";

/** Where a visitor is in the booking flow when it opens. All fields are optional. */
export interface BookingIntent {
  /** What they are planning. "other" is the "Something else" path. */
  need?: NeedId | "other";
  medium?: Medium;
  /** A package, by its Tier.value from data/pricing. */
  pkg?: string;
  /** "ask" opens the short question form instead of the booking steps. */
  mode?: "book" | "ask";
}

interface BookingApi {
  open: (intent?: BookingIntent) => void;
  close: () => void;
}

const BookingContext = createContext<BookingApi | null>(null);

export function useBooking(): BookingApi {
  const api = useContext(BookingContext);
  if (!api) throw new Error("useBooking must be used inside <BookingProvider>");
  return api;
}

/** The address of the full booking page for an intent. Works without JavaScript. */
export function bookHref(intent: BookingIntent = {}): string {
  const q = new URLSearchParams();
  if (intent.mode === "ask") q.set("ask", "1");
  if (intent.need) q.set("need", intent.need);
  if (intent.medium) q.set("medium", intent.medium);
  if (intent.pkg) q.set("package", intent.pkg);
  const s = q.toString();
  return s ? `/book/?${s}` : "/book/";
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; intent: BookingIntent; run: number }>({ open: false, intent: {}, run: 0 });

  const open = useCallback((intent: BookingIntent = {}) => {
    track("book_open", { label: intent.pkg ?? intent.need ?? intent.mode ?? "start" });
    setState((s) => ({ open: true, intent, run: s.run + 1 }));
  }, []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const api = useMemo(() => ({ open, close }), [open, close]);

  return (
    <BookingContext.Provider value={api}>
      {children}
      <BookingSheet open={state.open} intent={state.intent} run={state.run} onClose={close} />
    </BookingContext.Provider>
  );
}

interface BookLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  intent?: BookingIntent;
}

/**
 * A link to the booking page that opens the booking sheet in place when it can.
 * Modified clicks (new tab and so on) are left alone.
 */
export function BookLink({ intent, onClick, children, ...rest }: BookLinkProps) {
  const { open } = useBooking();
  return (
    <a
      {...rest}
      href={bookHref(intent)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(intent);
      }}
    >
      {children}
    </a>
  );
}
