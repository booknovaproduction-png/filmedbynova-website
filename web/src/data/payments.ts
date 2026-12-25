// Deposit payments. They run on Stripe Payment Links, so there are no keys on the site.
//
// Each package has its own link with a fixed deposit, kept in deposit-links.json. That file is written by
//   STRIPE_SECRET_KEY=... npm run stripe:links
// Run it again after changing a price: a link whose amount no longer matches the package is ignored.
// While a package has no link, its booking arrives by email and the client is sent a link by hand.
//
// `openLink` is for custom quotes on /deposit/. The same command prints it. Paste it below.
//
// Links to send with a quote:
//   /deposit/?package=<exact package name>   shows that package and its 50% deposit
//   /deposit/?amount=450                       any other deposit amount, in dollars
// Add &email=<client email> to prefill the receipt email and &ref=<your note> to tag the payment.
// The exact package name is the Tier.value in data/pricing.ts.
import depositLinks from "./deposit-links.json";
import { depositRate } from "./pricing";

export interface FixedLink {
  url: string;
  /** What the link charges, in dollars. */
  deposit: number;
}

export interface PaymentsConfig {
  /** The "customers choose what to pay" link, such as https://buy.stripe.com/... Empty means not set up yet. */
  openLink: string;
  /** Fixed-amount links, keyed by Tier.value from data/pricing.ts. */
  fixedLinks: Readonly<Record<string, FixedLink>>;
  /** Share of the package price taken as the deposit. */
  depositRate: number;
  /** 0.13 adds Ontario HST to the deposit. 0 charges the prices as listed. */
  hstRate: number;
}

export const STRIPE_DEPOSIT: PaymentsConfig = {
  openLink: "",
  fixedLinks: depositLinks as Record<string, FixedLink>,
  depositRate,
  hstRate: 0,
};

/** True for a usable https payment link. Anything else counts as not set up. */
export function isPaymentLink(url: string | undefined): url is string {
  return typeof url === "string" && /^https:\/\/[a-z0-9.-]+\//i.test(url);
}
