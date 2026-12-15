// The booking flow's rules, with no markup: which steps a visitor needs, what each choice leads to,
// where the flow starts for a given link, and what is remembered between visits.
import { addOns, catalog, type Medium, type Need, type NeedId, type PriceGroup, type Tier } from "@/data/pricing";
import type { BookingIntent } from "./BookingProvider";

/** Sent by the booking sheet when the page already shows the flow, so that copy takes the request instead. */
export const BOOK_EVENT = "nova:book";

export type Step = "need" | "medium" | "package" | "details" | "ask";
export type NeedChoice = NeedId | "other";

/** The package choice that means "help me choose". */
export const CUSTOM = "custom";

export interface Choice {
  need: NeedChoice | null;
  medium: Medium | null;
  /** A Tier.value, or CUSTOM. */
  pkg: string | null;
}

export interface Fields {
  name: string;
  email: string;
  date: string;
  location: string;
  notes: string;
  question: string;
  /** Optional extras from the old full form. */
  phone: string;
  business: string;
  budget: string;
  heard: string;
}
export type FieldName = keyof Fields;

export interface FlowState {
  choice: Choice;
  cur: Step;
  /** The steps behind the current one, oldest first. Back pops the last. */
  trail: Step[];
  /** Which way the step slides in. 0 means it just appears. */
  dir: -1 | 0 | 1;
  /** Goes up on every move, so effects can tell one move from the next. */
  nav: number;
  /** Whether the latest move should take keyboard focus to the step heading. */
  focus: boolean;
  /** A medium asked for by a link before a need was chosen (old ?service= links). */
  hint: Medium | null;
  fields: Fields;
  /** Add-ons picked, and the package kind they were picked for. */
  extras: { kind: string; values: string[] };
  /** Set once a request has gone through. */
  done: { kind: "book" | "ask"; message: string } | null;
}

export const NEED_DESC: Record<NeedId, string> = {
  brands: "Reels, product and brand photos",
  events: "Launches, parties, conferences",
  weddings: "Wedding films and photos",
  realestate: "Listing photos and walkthroughs",
  portraits: "Professionals, creators, teams",
};

/** How each medium reads on screen, and the Service value sent with the request. */
export const MED: Record<Medium, { label: string; service: string }> = {
  video: { label: "Video", service: "Video" },
  photo: { label: "Photos", service: "Photo" },
  both: { label: "Video and photos together", service: "Video + Photo" },
  monthly: { label: "Monthly content", service: "Monthly content" },
};

export const DONE_TEXT = {
  book: "Your request is with us. We’ll be in touch within a day.",
  ask: "Your question is with us. We’ll write back within a day.",
} as const;

const STEPS: readonly Step[] = ["need", "medium", "package", "details", "ask"];
const MEDIA: readonly Medium[] = ["video", "photo", "both", "monthly"];

const emptyChoice: Choice = { need: null, medium: null, pkg: null };
const emptyFields: Fields = { name: "", email: "", date: "", location: "", notes: "", question: "", phone: "", business: "", budget: "", heard: "" };

export const initialFlow: FlowState = {
  choice: emptyChoice,
  cur: "need",
  trail: [],
  dir: 0,
  nav: 0,
  focus: false,
  hint: null,
  fields: emptyFields,
  extras: { kind: "", values: [] },
  done: null,
};

/* ---------- The catalogue ---------- */

export function needOf(id: string | null | undefined): Need | null {
  return catalog.find((n) => n.id === id) ?? null;
}

export function groupOf(need: Need | null, medium: Medium | null | undefined): PriceGroup | null {
  return need?.groups.find((g) => g.medium === medium) ?? null;
}

export interface TierHit {
  need: Need;
  group: PriceGroup;
  tier: Tier;
}

export function tierOf(value: string | null | undefined): TierHit | null {
  if (!value || value === CUSTOM) return null;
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

export function money(n: number): string {
  return `$${n.toLocaleString("en-CA")}`;
}

/** "from $350" for a set of tiers. A per-person add-on is not a starting price. */
export function fromLabel(tiers: readonly Tier[]): string {
  const own = tiers.filter((t) => !/person/.test(t.small));
  const low = Math.min(...(own.length ? own : tiers).map((t) => amount(t.price)));
  return `from ${money(low)}`;
}

/**
 * The price on the first step. One starting number can mislead where the kinds differ a lot,
 * so events name the video price too, and weddings keep the engagement session apart from the day.
 */
export function needPrice(need: Need): { price: string; small?: string } {
  const all = need.groups.flatMap((g) => g.tiers);
  if (need.id === "weddings") {
    const engaged = all.filter((t) => t.name === "Engagement");
    const day = all.filter((t) => t.name !== "Engagement");
    return { price: fromLabel(day), small: engaged[0] ? `engagements ${engaged[0].price}` : undefined };
  }
  if (need.id === "events") {
    const video = groupOf(need, "video");
    return { price: fromLabel(all), small: video ? `video ${fromLabel(video.tiers)}` : undefined };
  }
  return { price: fromLabel(all) };
}

/** "$1,000 / month" */
export function priceLabel(tier: Tier): string {
  return tier.price + (tier.small ? ` ${tier.small}` : "");
}

/* ---------- Add-ons, as the old full form offered them ---------- */

export interface AddOn {
  /** The text sent under "Add-ons". */
  value: string;
  label: string;
  amount: number;
}

// `item` is the name in data/pricing, which is where the price comes from.
const ADD_ON_LIST: Record<"Video" | "Photo", { item: string; label: string; sent: string }[]> = {
  Video: [
    { item: "Extra hour", label: "Extra hour", sent: "extra hour" },
    { item: "Rush delivery (48hr)", label: "48hr rush", sent: "48hr rush delivery" },
    { item: "Raw footage", label: "Raw footage", sent: "raw footage" },
    { item: "Additional shooter", label: "Second shooter", sent: "additional shooter" },
  ],
  Photo: [
    { item: "Extra hour", label: "Extra hour", sent: "extra hour" },
    { item: "Rush delivery (48hr)", label: "48hr rush", sent: "48hr rush delivery" },
  ],
};

/** The add-ons that fit a chosen package. Only single video or photo packages have any. */
export function addOnsFor(hit: TierHit | null): { kind: string; items: AddOn[] } {
  const kind = hit?.group.medium === "video" ? "Video" : hit?.group.medium === "photo" ? "Photo" : null;
  if (!kind) return { kind: "", items: [] };
  const priced = addOns.find((g) => g.title === kind)?.items ?? [];
  const items = ADD_ON_LIST[kind].flatMap((a) => {
    const p = priced.find((i) => i.name === a.item);
    return p ? [{ value: `${kind}: ${a.sent} (${p.price})`, label: `${a.label} ${p.price}`, amount: amount(p.price) }] : [];
  });
  return { kind, items };
}

/* ---------- What a request says about the choices ---------- */

export function isCustom(choice: Choice): boolean {
  return !tierOf(choice.pkg);
}

export function requestSummary(choice: Choice): { Planning: string; Service: string; Package: string } {
  const need = needOf(choice.need);
  const hit = tierOf(choice.pkg);
  return {
    Planning: need ? need.plan : "Something else",
    Service: choice.medium ? MED[choice.medium].service : "Not sure yet",
    Package: hit ? `${hit.tier.value} (${priceLabel(hit.tier)})` : "Not sure yet / custom",
  };
}

/* ---------- Steps ---------- */

/** The steps this visitor actually needs. */
export function pathFor(cur: Step, choice: Choice): Step[] {
  if (cur === "ask") return ["ask"];
  const need = needOf(choice.need);
  const p: Step[] = ["need"];
  if (need && need.groups.length > 1) p.push("medium");
  if (need) p.push("package");
  p.push("details");
  return p;
}

export function progress(state: FlowState): { label: string; fraction: number } {
  if (state.done) return { label: "Sent", fraction: 1 };
  const p = pathFor(state.cur, state.choice);
  const i = Math.max(p.indexOf(state.cur), 0);
  const total = state.cur === "need" ? 4 : p.length; // nothing chosen yet: assume the full path
  return { label: state.cur === "ask" ? "Quick question" : `Step ${i + 1} of ${total}`, fraction: (i + 1) / total };
}

export interface Crumb {
  to: Step;
  text: string;
  price?: string;
}

/** The choices made so far. Each one leads back to its step. */
export function crumbsFor(state: FlowState): Crumb[] {
  const { cur, choice } = state;
  if (state.done) return [];
  const need = needOf(choice.need);
  const hit = tierOf(choice.pkg);
  const out: Crumb[] = [];
  if (cur !== "need" && cur !== "ask" && choice.need) out.push({ to: "need", text: need ? need.plan : "Something else" });
  if ((cur === "package" || cur === "details") && need && need.groups.length > 1 && choice.medium) out.push({ to: "medium", text: MED[choice.medium].label });
  if (cur === "details" && need && choice.pkg) out.push({ to: "package", text: hit ? hit.tier.name : "Not sure yet", price: hit ? priceLabel(hit.tier) : undefined });
  return out;
}

/* ---------- Remembering where a visitor left off ---------- */

const STORE_KEY = "nova_book";

export interface Stored {
  choice: Choice;
  cur: Step;
  trail: Step[];
}

function isStep(v: unknown): v is Step {
  return typeof v === "string" && (STEPS as readonly string[]).includes(v);
}
function isMedium(v: unknown): v is Medium {
  return typeof v === "string" && (MEDIA as readonly string[]).includes(v);
}

/** Checks a saved position against today's catalogue. Anything that no longer adds up is dropped. */
function coherent(choice: Choice, cur: Step): boolean {
  if (cur === "need") return true;
  if (cur === "ask") return false; // a half-asked question is not resumed
  const need = needOf(choice.need);
  if (!need) return choice.need === "other" && cur === "details";
  if (cur === "medium") return need.groups.length > 1;
  const group = groupOf(need, choice.medium);
  if (!group) return false;
  if (cur === "package") return true;
  return choice.pkg === CUSTOM || tierOf(choice.pkg)?.group === group;
}

export function loadFlow(): Stored | null {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "null");
    if (typeof raw !== "object" || raw === null) return null;
    const v = raw as { s?: Partial<Record<keyof Choice, unknown>>; c?: unknown };
    if (!v.s || !isStep(v.c)) return null;
    const need = v.s.need === "other" ? "other" : (needOf(typeof v.s.need === "string" ? v.s.need : null)?.id ?? null);
    const choice: Choice = { need, medium: isMedium(v.s.medium) ? v.s.medium : null, pkg: typeof v.s.pkg === "string" ? v.s.pkg : null };
    if (!coherent(choice, v.c)) return null;
    // The steps behind the saved one are always the start of its path.
    const path = pathFor(v.c, choice);
    return { choice, cur: v.c, trail: path.slice(0, Math.max(path.indexOf(v.c), 0)) };
  } catch {
    return null;
  }
}

export function saveFlow(state: FlowState): void {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify({ s: state.choice, c: state.cur, t: state.trail }));
  } catch {
    // Private browsing can refuse storage. The flow still works without it.
  }
}

export function clearFlow(): void {
  try {
    sessionStorage.removeItem(STORE_KEY);
  } catch {
    // Nothing to clear.
  }
}

/* ---------- Links into the flow ---------- */

const SERVICE_MEDIUM: Record<string, Medium> = { Video: "video", Photo: "photo", "Video + Photo": "both", "Monthly content": "monthly" };

/**
 * Reads a booking link's query. Understands the new names (need, medium, package, ask)
 * and the old site's (package, service, sent).
 */
export function intentFromSearch(search: string): { intent: BookingIntent; sent: boolean } {
  const q = new URLSearchParams(search);
  const intent: BookingIntent = {};
  const need = q.get("need");
  if (need === "other") intent.need = "other";
  else if (needOf(need)) intent.need = needOf(need)?.id;
  const medium = q.get("medium");
  const service = SERVICE_MEDIUM[q.get("service") ?? ""];
  if (isMedium(medium)) intent.medium = medium;
  else if (service) intent.medium = service;
  const pkg = q.get("package");
  if (pkg) intent.pkg = pkg;
  if (q.get("ask")) intent.mode = "ask";
  return { intent, sent: Boolean(q.get("sent")) };
}

/* ---------- Moves ---------- */

export type FlowAction =
  | { type: "open"; intent: BookingIntent; stored: Stored | null; sent?: boolean; focus: boolean }
  | { type: "need"; value: NeedChoice }
  | { type: "medium"; value: Medium }
  | { type: "package"; value: string }
  | { type: "go"; step: Step }
  | { type: "back" }
  | { type: "jump"; step: Step }
  | { type: "field"; name: FieldName; value: string }
  | { type: "extra"; kind: string; value: string }
  | { type: "sent"; kind: "book" | "ask"; message: string };

function forward(state: FlowState, choice: Choice, ...steps: Step[]): FlowState {
  const next = steps[steps.length - 1] ?? state.cur;
  return { ...state, choice, trail: [...state.trail, state.cur, ...steps.slice(0, -1)], cur: next, dir: 1, nav: state.nav + 1, focus: true };
}

/** Where the flow starts when it is opened. A link's package wins, then its need, then wherever the visitor left off. */
function open(state: FlowState, a: Extract<FlowAction, { type: "open" }>): FlowState {
  // After a request has gone through, the next opening starts clean.
  const base: FlowState = state.done ? { ...initialFlow, nav: state.nav } : state;
  const at = { dir: 0, nav: base.nav + 1, focus: a.focus } as const;
  const { intent } = a;
  if (a.sent) return { ...initialFlow, ...at, cur: "details", done: { kind: "book", message: DONE_TEXT.book } };
  if (intent.mode === "ask") return { ...base, ...at, hint: null, trail: ["need"], cur: "ask" };

  const hit = tierOf(intent.pkg);
  if (hit) {
    const trail: Step[] = hit.need.groups.length > 1 ? ["need", "medium", "package"] : ["need", "package"];
    return { ...base, ...at, hint: null, choice: { need: hit.need.id, medium: hit.group.medium, pkg: hit.tier.value }, trail, cur: "details" };
  }
  if (intent.need === "other") {
    return { ...base, ...at, hint: null, choice: { need: "other", medium: null, pkg: CUSTOM }, trail: ["need"], cur: "details" };
  }
  const need = needOf(intent.need);
  if (need) {
    const only = need.groups.length === 1 ? need.groups[0] : undefined;
    const medium = groupOf(need, intent.medium)?.medium ?? only?.medium ?? null;
    const trail: Step[] = medium && need.groups.length > 1 ? ["need", "medium"] : ["need"];
    return { ...base, ...at, hint: null, choice: { need: need.id, medium, pkg: null }, trail, cur: medium ? "package" : "medium" };
  }

  const hint = intent.medium ?? null;
  const kept: Stored | null = a.stored ?? (base.nav > 0 && base.cur !== "ask" ? { choice: base.choice, cur: base.cur, trail: base.trail } : null);
  if (kept) return { ...base, ...at, hint, choice: kept.choice, cur: kept.cur, trail: kept.trail };
  return { ...base, ...at, hint, choice: emptyChoice, trail: [], cur: "need" };
}

export function reduce(state: FlowState, a: FlowAction): FlowState {
  switch (a.type) {
    case "open":
      return open(state, a);

    case "need": {
      const same = state.choice.need === a.value;
      const kept: Choice = same ? state.choice : { need: a.value, medium: null, pkg: null };
      const need = needOf(a.value);
      if (!need) return forward(state, { need: "other", medium: state.hint, pkg: CUSTOM }, "details");
      const only = need.groups.length === 1 ? need.groups[0] : undefined;
      if (only) return forward(state, { ...kept, medium: only.medium }, "package");
      // A link that already said "photo" does not ask again. The choice still shows, and can be changed.
      if (!same && groupOf(need, state.hint)) return forward(state, { ...kept, medium: state.hint }, "medium", "package");
      return forward(state, kept, "medium");
    }

    case "medium": {
      const pkg = state.choice.medium === a.value ? state.choice.pkg : null;
      return forward({ ...state, hint: null }, { ...state.choice, medium: a.value, pkg }, "package");
    }

    case "package":
      return forward(state, { ...state.choice, pkg: a.value }, "details");

    case "go":
      return forward(state, state.choice, a.step);

    case "back": {
      const prev = state.trail[state.trail.length - 1];
      if (!prev) return state;
      return { ...state, trail: state.trail.slice(0, -1), cur: prev, dir: -1, nav: state.nav + 1, focus: true };
    }

    case "jump": {
      const i = state.trail.indexOf(a.step);
      return { ...state, trail: i >= 0 ? state.trail.slice(0, i) : [], cur: a.step, dir: -1, nav: state.nav + 1, focus: true };
    }

    case "field":
      return { ...state, fields: { ...state.fields, [a.name]: a.value } };

    case "extra": {
      const values = state.extras.kind === a.kind ? state.extras.values : [];
      const next = values.includes(a.value) ? values.filter((v) => v !== a.value) : [...values, a.value];
      return { ...state, extras: { kind: a.kind, values: next } };
    }

    case "sent":
      return { ...state, done: { kind: a.kind, message: a.message }, dir: 0, nav: state.nav + 1, focus: true };
  }
}
