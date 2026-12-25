// The booking flow's rules, with no markup: where it starts for a given link, what each choice leads to,
// and what is remembered between visits. Two screens at most: pick a package, then book it.
// Anything that is not a package with a deposit is an enquiry and goes to its own form.
import { catalog, depositFor, type Medium, type Need, type NeedId, type PriceGroup, type Tier } from "@/data/pricing";
import type { BookingIntent } from "./BookingProvider";

/** Sent by the booking sheet when the page already shows the flow, so that copy takes the request instead. */
export const BOOK_EVENT = "nova:book";

/** "pick" lists the packages, "book" takes the date and the deposit, "ask" is the enquiry form. */
export type Step = "pick" | "book" | "ask";

export interface Fields {
  name: string;
  email: string;
  date: string;
  location: string;
  notes: string;
  question: string;
}
export type FieldName = keyof Fields;

/** "paid" is a deposit that went through, "book" a booking still waiting for its payment link. */
export type DoneKind = "paid" | "book" | "ask";

export interface FlowState {
  need: NeedId;
  /** The kind of work a link asked for. Its packages are listed first. */
  medium: Medium | null;
  /** A Tier.value. */
  pkg: string | null;
  cur: Step;
  /** What an enquiry is about, sent with it. */
  about: string;
  /** Whether there is a package list to go back to. */
  back: boolean;
  /** Which way the step slides in. 0 means it just appears. */
  dir: -1 | 0 | 1;
  /** Goes up on every move, so effects can tell one move from the next. */
  nav: number;
  /** Whether the latest move should take keyboard focus to the step heading. */
  focus: boolean;
  fields: Fields;
  done: { kind: DoneKind; message: string } | null;
}

export const PAID_TEXT = "Your deposit went through, and Stripe is emailing your receipt.";
const SENT_TEXT = "Your message is with us. We’ll write back within a day.";

const emptyFields: Fields = { name: "", email: "", date: "", location: "", notes: "", question: "" };

export const initialFlow: FlowState = {
  need: catalog[0]?.id ?? "brands",
  medium: null,
  pkg: null,
  cur: "pick",
  about: "",
  back: false,
  dir: 0,
  nav: 0,
  focus: false,
  fields: emptyFields,
  done: null,
};

/* ---------- The catalogue ---------- */

export function needOf(id: string | null | undefined): Need | null {
  return catalog.find((n) => n.id === id) ?? null;
}

export interface TierHit {
  need: Need;
  group: PriceGroup;
  tier: Tier;
}

export function tierOf(value: string | null | undefined): TierHit | null {
  if (!value) return null;
  for (const need of catalog) {
    for (const group of need.groups) {
      const tier = group.tiers.find((t) => t.value === value);
      if (tier) return { need, group, tier };
    }
  }
  return null;
}

/** "$1,300" as a number. */
export function amount(price: string): number {
  return parseInt(price.replace(/[^0-9]/g, ""), 10) || 0;
}

/** "$1,000 / month" */
export function priceLabel(tier: Tier): string {
  return tier.price + (tier.small ? ` ${tier.small}` : "");
}

/* ---------- Remembering the package ---------- */

const STORE_KEY = "nova_book";

export function loadPackage(): string | null {
  try {
    return tierOf(sessionStorage.getItem(STORE_KEY))?.tier.value ?? null;
  } catch {
    return null;
  }
}

/** Keeps the chosen package for this browser session. Null forgets it. */
export function savePackage(pkg: string | null): void {
  try {
    if (pkg) sessionStorage.setItem(STORE_KEY, pkg);
    else sessionStorage.removeItem(STORE_KEY);
  } catch {
    // Private browsing can refuse storage. The flow still works without it.
  }
}

/* ---------- A booking on its way through Stripe ---------- */

const PENDING_KEY = "nova_pending";
const PENDING_FOR = 24 * 60 * 60 * 1000;

/** Holds the booking details while the client is on Stripe's page. */
export function savePending(details: Record<string, string>): void {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ at: Date.now(), details }));
  } catch {
    // The payment's own reference still says which package, date and place.
  }
}

export function clearPending(): void {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    // Nothing to clear.
  }
}

export function loadPending(): Record<string, string> | null {
  try {
    const raw = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "null") as { at?: unknown; details?: unknown } | null;
    if (!raw || typeof raw.at !== "number" || Date.now() - raw.at > PENDING_FOR) return null;
    if (typeof raw.details !== "object" || raw.details === null) return null;
    return Object.fromEntries(Object.entries(raw.details).filter((e): e is [string, string] => typeof e[1] === "string"));
  } catch {
    return null;
  }
}

/* ---------- Links into the flow ---------- */

/**
 * Reads a booking link's query: need, medium, package and ask, `sent` after a plain form post,
 * and `paid`, which holds the Stripe checkout id when a client comes back from paying.
 */
export function intentFromSearch(search: string): { intent: BookingIntent; sent: boolean; paid: string } {
  const q = new URLSearchParams(search);
  const intent: BookingIntent = {};
  const need = q.get("need");
  if (need === "other") intent.need = "other";
  else if (needOf(need)) intent.need = needOf(need)?.id;
  const medium = q.get("medium");
  intent.medium = catalog.flatMap((n) => n.groups).find((g) => g.medium === medium)?.medium;
  const pkg = q.get("package");
  if (pkg) intent.pkg = pkg;
  if (q.get("ask")) intent.mode = "ask";
  return { intent, sent: Boolean(q.get("sent")), paid: q.get("paid") ?? "" };
}

/* ---------- Moves ---------- */

export type FlowAction =
  | { type: "open"; intent: BookingIntent; stored: string | null; sent?: boolean; paid?: boolean; focus: boolean }
  | { type: "need"; value: NeedId }
  | { type: "package"; value: string }
  | { type: "ask"; about: string }
  | { type: "back" }
  | { type: "field"; name: FieldName; value: string }
  | { type: "sent"; kind: DoneKind; message: string };

/** Books a package, or asks about it when its price depends on a head count. */
function choose(state: FlowState, hit: TierHit): FlowState {
  if (depositFor(hit.tier) === null) return { ...state, need: hit.need.id, cur: "ask", about: hit.tier.value, back: true };
  return { ...state, need: hit.need.id, pkg: hit.tier.value, cur: "book", back: true };
}

/** Where the flow starts when it is opened. A link's package wins, then its need, then the package looked at last. */
function open(state: FlowState, a: Extract<FlowAction, { type: "open" }>): FlowState {
  // After a request has gone through, the next opening starts clean.
  const from = state.done ? initialFlow : state;
  const base: FlowState = { ...from, dir: 0, nav: state.nav + 1, focus: a.focus, back: false };
  const { intent } = a;
  if (a.paid) return { ...base, done: { kind: "paid", message: PAID_TEXT } };
  if (a.sent) return { ...base, done: { kind: "ask", message: SENT_TEXT } };
  if (intent.mode === "ask") return { ...base, cur: "ask", about: "" };
  if (intent.need === "other") return { ...base, cur: "ask", about: "Custom quote" };
  const hit = tierOf(intent.pkg);
  if (hit) return choose(base, hit);
  const need = needOf(intent.need);
  if (need) return { ...base, need: need.id, medium: intent.medium ?? null, cur: "pick" };
  const kept = tierOf(a.stored);
  return kept ? choose(base, kept) : { ...base, cur: "pick" };
}

export function reduce(state: FlowState, a: FlowAction): FlowState {
  const move = { nav: state.nav + 1, focus: true } as const;
  switch (a.type) {
    case "open":
      return open(state, a);
    case "need":
      return { ...state, need: a.value, medium: null };
    case "package": {
      const hit = tierOf(a.value);
      return hit ? { ...choose(state, hit), ...move, dir: 1 } : state;
    }
    case "ask":
      return { ...state, ...move, cur: "ask", about: a.about, back: true, dir: 1 };
    case "back":
      return { ...state, ...move, cur: "pick", pkg: null, back: false, dir: -1 };
    case "field":
      return { ...state, fields: { ...state.fields, [a.name]: a.value } };
    case "sent":
      return { ...state, ...move, dir: 0, done: { kind: a.kind, message: a.message } };
  }
}
