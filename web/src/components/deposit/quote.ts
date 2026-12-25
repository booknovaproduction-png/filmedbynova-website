// The sums and the payment link behind the deposit page. No markup here.
import { catalog, type Medium, type NeedId } from "@/data/pricing";
import { isPaymentLink, STRIPE_DEPOSIT, type PaymentsConfig } from "@/data/payments";

/** The value of the "Something else on my quote" choice. */
export const CUSTOM = "custom";

export interface DepositOption {
  /** The exact package name, Tier.value in data/pricing.ts. */
  value: string;
  /** What the menu shows, such as "Wedding · Video · Standard · $1,400". */
  label: string;
  /** Package price in dollars. */
  price: number;
  /** The name that tags the payment in Stripe when the link carries no ref. */
  refName: string;
}
export interface DepositOptionGroup {
  label: string;
  options: DepositOption[];
}

const shortNeed: Record<NeedId, string> = {
  brands: "Brand",
  events: "Event",
  weddings: "Wedding",
  realestate: "Real estate",
  portraits: "Portrait",
};
const mediumName: Record<Exclude<Medium, "monthly">, string> = {
  video: "Video",
  photo: "Photo",
  both: "Video + photo",
};

/** Every one-off package. Monthly retainers and per-person prices are not paid by deposit here. */
export const optionGroups: DepositOptionGroup[] = catalog.map((need) => ({
  label: need.label,
  options: need.groups.flatMap((group) => {
    const medium = group.medium;
    if (medium === "monthly") return [];
    return group.tiers
      .filter((tier) => !tier.small)
      .map((tier) => ({
        value: tier.value,
        label: medium === "both" ? `${tier.name} · ${tier.price}` : `${shortNeed[need.id]} · ${mediumName[medium]} · ${tier.name} · ${tier.price}`,
        price: Number(tier.price.replace(/[^0-9.]/g, "")),
        refName: `${need.label} · ${mediumName[medium]} · ${tier.name}`,
      }));
  }),
}));

export function findOption(value: string): DepositOption | undefined {
  for (const group of optionGroups) {
    const hit = group.options.find((o) => o.value === value);
    if (hit) return hit;
  }
  return undefined;
}

/** Dollars, with cents only when there are any. */
export function money(n: number): string {
  return "$" + n.toLocaleString("en-CA", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function cents(n: number): number {
  return Math.round(n * 100) / 100;
}

/** What the page reads from the address: ?package, ?amount, ?email, ?ref and ?paid. */
export interface DepositQuery {
  pkg: string;
  amount: string;
  email: string;
  ref: string;
  paid: boolean;
}

export function readQuery(search: string): DepositQuery {
  const q = new URLSearchParams(search);
  const want = q.get("package");
  const amount = q.get("amount");
  let pkg = want && (want === CUSTOM || findOption(want)) ? want : "";
  let typed = "";
  // An amount only counts when the link names no package we know.
  if (amount && !pkg) {
    pkg = CUSTOM;
    typed = amount.replace(/[^0-9.]/g, "");
  }
  return { pkg, amount: typed, email: q.get("email") ?? "", ref: q.get("ref") ?? "", paid: Boolean(q.get("paid")) };
}

export interface DepositState {
  /** Deposit in dollars, or null while there is nothing to pay yet. */
  deposit: number | null;
  /** True when a custom amount was typed and it is not a usable number. */
  badAmount: boolean;
  /** Summary rows. A null row is not shown. */
  rows: { price: string | null; hst: string | null; deposit: string | null; balance: string | null };
  /** The Stripe address to send the client to, or "" when payment cannot start. */
  link: string;
  /** Tags the payment in Stripe and in analytics. */
  ref: string;
  /** True when no payment link is set up for this choice. */
  notSetUp: boolean;
}

export function slug(raw: string): string {
  return (
    raw
      .normalize("NFD")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 190) || "deposit"
  );
}

/** The Stripe address for a deposit: the package's own link when its amount is current, else the open one. "" when neither is set up. */
export function payLink(input: { pkg: string; deposit: number; ref: string; email: string }, config: PaymentsConfig = STRIPE_DEPOSIT): string {
  const fixed = config.fixedLinks[input.pkg];
  let base = "";
  const q = new URLSearchParams();
  if (fixed && fixed.deposit === input.deposit && isPaymentLink(fixed.url)) base = fixed.url;
  else if (isPaymentLink(config.openLink)) {
    base = config.openLink;
    q.set("prefilled_amount", String(Math.round(input.deposit * 100)));
  }
  if (!base) return "";
  q.set("client_reference_id", input.ref);
  const email = input.email.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) q.set("prefilled_email", email);
  return `${base}${base.includes("?") ? "&" : "?"}${q}`;
}

export function depositState(input: { pkg: string; amount: string; email: string; ref: string }, config: PaymentsConfig = STRIPE_DEPOSIT): DepositState {
  const option = findOption(input.pkg);
  const rows: DepositState["rows"] = { price: null, hst: null, deposit: null, balance: null };
  let deposit = NaN;
  let badAmount = false;

  if (input.pkg === CUSTOM) {
    deposit = parseFloat(input.amount.replace(/[$,\s]/g, ""));
    if (!(deposit >= 1 && deposit <= 50000)) deposit = NaN;
    badAmount = input.amount !== "" && Number.isNaN(deposit);
    if (!Number.isNaN(deposit)) rows.deposit = money(deposit);
  } else if (option && option.price > 0) {
    const base = option.price * config.depositRate;
    const tax = base * (config.hstRate || 0);
    deposit = cents(base + tax);
    rows.price = money(option.price);
    rows.hst = config.hstRate ? `${money(cents(tax))} on the deposit` : null;
    rows.deposit = money(deposit);
    rows.balance = money(cents(option.price - base)) + (config.hstRate ? " + HST" : "");
  }

  const ready = !Number.isNaN(deposit);
  const ref = slug(input.ref || option?.refName || "deposit");
  const link = ready ? payLink({ pkg: input.pkg, deposit, ref, email: input.email }, config) : "";

  return { deposit: ready ? deposit : null, badAmount, rows, link, ref, notSetUp: !isPaymentLink(config.openLink) && !link };
}
