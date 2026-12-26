// Google Analytics, loaded only after the visitor allows it. Nothing is requested from Google before that.
import { site } from "@/data/site";

export type Choice = "granted" | "denied";

const CHOICE_KEY = "nova_consent";
const OFF_KEY = `ga-disable-${site.analyticsId}`;
/** Campaign tags are kept in the addresses sent to Google. Everything else after "?" is dropped. */
const CAMPAIGN = /^(utm_\w+|gclid|gbraid|wbraid)$/;

/* ---------- The visitor's choice ---------- */

const listeners = new Set<() => void>();
/** Holds the choice for this visit when the browser refuses to store it. */
let unsaved: Choice | null = null;

export function readChoice(): Choice | null {
  try {
    const saved = window.localStorage.getItem(CHOICE_KEY);
    if (saved === "granted" || saved === "denied") return saved;
  } catch {
    // Storage is blocked.
  }
  return unsaved;
}

export function saveChoice(choice: Choice): void {
  unsaved = choice;
  try {
    window.localStorage.setItem(CHOICE_KEY, choice);
  } catch {
    // Storage is blocked, so the choice lasts until the page is closed.
  }
  listeners.forEach((tell) => tell());
}

export function watchChoice(tell: () => void): () => void {
  listeners.add(tell);
  window.addEventListener("storage", tell);
  return () => {
    listeners.delete(tell);
    window.removeEventListener("storage", tell);
  };
}

/* ---------- Google Analytics ---------- */

/** An address without its private parts. Quote links to the deposit page carry the client's email. */
export function cleanUrl(address: string): string {
  try {
    const url = new URL(address);
    for (const key of [...url.searchParams.keys()]) {
      if (!CAMPAIGN.test(key)) url.searchParams.delete(key);
    }
    url.hash = "";
    return url.href;
  } catch {
    return "";
  }
}

let lastPath: string | null = null;

/** Loads Google Analytics the first time, then counts a view of the page now open. Only runs on the live site. */
export function countPage(path: string): void {
  if (window.location.hostname !== new URL(site.url).hostname) return;
  (window as unknown as Record<string, unknown>)[OFF_KEY] = false;

  if (!window.gtag) {
    const queue = (window.dataLayer = window.dataLayer ?? []);
    // Google's script only understands the arguments object itself, not an array.
    window.gtag = function gtag() {
      queue.push(arguments);
    };
    window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.gtag("set", { page_location: cleanUrl(window.location.href), page_referrer: cleanUrl(document.referrer) });
    window.gtag("js", new Date());
    window.gtag("config", site.analyticsId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${site.analyticsId}`;
    document.head.append(script);
  }

  if (path === lastPath) return;
  lastPath = path;
  window.gtag("set", { page_location: cleanUrl(window.location.href) });
  // The new page's title can arrive a moment after its address.
  window.setTimeout(() => window.gtag?.("event", "page_view", { page_title: document.title }), 200);
}

/** Stops counting and removes the cookies Google Analytics left. */
export function stopCounting(): void {
  (window as unknown as Record<string, unknown>)[OFF_KEY] = true;
  lastPath = null;
  const host = window.location.hostname;
  for (const pair of document.cookie.split("; ")) {
    const name = pair.split("=")[0] ?? "";
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  }
}
