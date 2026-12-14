"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { track } from "@/lib/track";
import styles from "./PricingTabs.module.css";

export interface PricingTab {
  /** Also the panel's id and its address: /pricing#weddings opens the tab with id "weddings". */
  id: string;
  label: string;
  content: ReactNode;
}

export interface PricingTabsProps {
  tabs: PricingTab[];
  /** Accessible name of the tab row, such as "What are you shooting?". */
  label: string;
}

/**
 * A row of tabs with one panel showing at a time.
 * Without JavaScript the tab row is hidden and every panel shows, one after another, under its own heading.
 */
export function PricingTabs({ tabs, label }: PricingTabsProps) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  // False until the browser has taken over. Until then the panels are plain sections.
  const [ready, setReady] = useState(false);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const panelsRef = useRef<HTMLDivElement | null>(null);
  // Set when a tab was opened by its address, so the page moves to it once it is on screen.
  const jump = useRef(false);

  // Open the tab named in the address, on arrival and whenever the address changes.
  useEffect(() => {
    const fromAddress = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!tabs.some((t) => t.id === id)) return;
      jump.current = true;
      setActive(id);
    };
    fromAddress();
    setReady(true);
    window.addEventListener("hashchange", fromAddress);
    window.addEventListener("popstate", fromAddress);
    return () => {
      window.removeEventListener("hashchange", fromAddress);
      window.removeEventListener("popstate", fromAddress);
    };
  }, [tabs]);

  // Keep the open tab's name in view in the row, and bring its panel up when the address asked for it.
  useEffect(() => {
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (row && tab) {
      const left = tab.offsetLeft - row.offsetLeft;
      if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = Math.max(0, left - 24);
    }
    if (!jump.current) return;
    jump.current = false;
    panelsRef.current?.querySelector("[data-active]")?.scrollIntoView({ block: "start" });
  }, [active, ready]);

  const choose = useCallback((id: string, name: string) => {
    setActive(id);
    // Keeps the address in step so the open tab can be shared or reloaded. The page does not move.
    window.history.replaceState(null, "", `#${id}`);
    track("pricing_tab", { label: name });
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = tabs.findIndex((t) => t.id === active);
    const last = tabs.length - 1;
    const to = e.key === "ArrowRight" ? (at === last ? 0 : at + 1) : e.key === "ArrowLeft" ? (at <= 0 ? last : at - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    const next = tabs[to];
    if (!next) return;
    e.preventDefault();
    choose(next.id, next.label);
    rowRef.current?.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  };

  return (
    <div className={styles.root} data-ready={ready ? "" : undefined}>
      <div className={styles.bar}>
        <div ref={rowRef} className={styles.tabs} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              className={styles.tab}
              aria-selected={t.id === active}
              aria-controls={t.id}
              tabIndex={t.id === active ? 0 : -1}
              onClick={() => choose(t.id, t.label)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={panelsRef}>
        {tabs.map((t) => (
          <section
            key={t.id}
            id={t.id}
            className={styles.panel}
            data-active={t.id === active ? "" : undefined}
            role={ready ? "tabpanel" : undefined}
            aria-labelledby={ready ? `tab-${t.id}` : `title-${t.id}`}
          >
            <h2 id={`title-${t.id}`} className={styles.title}>
              {t.label}
            </h2>
            {t.content}
          </section>
        ))}
      </div>
    </div>
  );
}
