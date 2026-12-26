"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { countPage, readChoice, saveChoice, stopCounting, watchChoice, type Choice } from "@/lib/analytics";
import styles from "./Analytics.module.css";

/** "unknown" until the page is running in the browser, then the saved choice, or null when there is none. */
function useChoice(): Choice | null | "unknown" {
  return useSyncExternalStore<Choice | null | "unknown">(watchChoice, readChoice, () => "unknown");
}

/** Counts page views once the visitor allows it, and asks them the first time they visit. */
export function Analytics() {
  const path = usePathname();
  const choice = useChoice();

  useEffect(() => {
    if (choice === "granted") countPage(path);
    else if (choice === "denied") stopCounting();
  }, [choice, path]);

  if (choice !== null) return null;
  return (
    <section className={styles.banner} aria-label="Cookies">
      <p>
        Can we use analytics cookies to see how people find and use this site?{" "}
        <Link href="/privacy">Privacy</Link>
      </p>
      <div className={styles.actions}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveChoice("denied")}>
          No thanks
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveChoice("granted")}>
          Allow
        </button>
      </div>
    </section>
  );
}

/** Shows the current choice on the privacy page and lets the visitor change it. */
export function CookieChoice() {
  const choice = useChoice();
  if (choice === "unknown") return null;
  const on = choice === "granted";
  return (
    <div className={styles.choice}>
      <p role="status">Analytics cookies are {on ? "on" : "off"} in this browser.</p>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveChoice(on ? "denied" : "granted")}>
        {on ? "Turn off" : "Turn on"}
      </button>
    </div>
  );
}
