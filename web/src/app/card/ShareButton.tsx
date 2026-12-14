"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const noChange = () => () => {};

/** Opens the phone's share sheet for the card. Shows nothing where the browser cannot share. */
export function ShareButton({ className, title, text, url, children }: { className?: string; title: string; text: string; url: string; children: ReactNode }) {
  const canShare = useSyncExternalStore(
    noChange,
    () => typeof navigator.share === "function",
    () => false,
  );
  if (!canShare) return null;
  return (
    <button
      className={className}
      type="button"
      onClick={() => {
        // Closing the share sheet rejects the promise. That is not an error.
        navigator.share({ title, text, url }).catch(() => {});
      }}
    >
      {children}
    </button>
  );
}
