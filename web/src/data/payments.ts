// Deposit payments. They run on Stripe Payment Links, so there are no keys on the site.
//
// SETUP (once, in the Stripe dashboard):
// 1. Payment Links > New > "Customers choose what to pay", currency CAD, name it "Deposit".
// 2. After payment > "Don't show confirmation page" and send people to
//    https://filmedbynova.ca/deposit.html?paid=1
// 3. Paste the link into `openLink` below.
//
// Until `openLink` holds a link, the deposit page shows the amounts, keeps the pay button
// switched off and asks the client to reply to their quote email.
//
// Links to send with a quote:
//   deposit.html?package=<exact package name>   shows that package and its 50% deposit
//   deposit.html?amount=450                      any other deposit amount, in dollars
// Add &email=<client email> to prefill the receipt email and &ref=<your note> to tag the payment.
// The exact package name is the Tier.value in data/pricing.ts.

export interface PaymentsConfig {
  /** The "customers choose what to pay" link, such as https://buy.stripe.com/... Empty means not set up yet. */
  openLink: string;
  /** Optional fixed-amount links, keyed by Tier.value from data/pricing.ts. */
  fixedLinks: Readonly<Record<string, string>>;
  /** Share of the package price taken as the deposit. */
  depositRate: number;
  /** 0.13 adds Ontario HST to the deposit. 0 charges the prices as listed. */
  hstRate: number;
}

export const STRIPE_DEPOSIT: PaymentsConfig = {
  openLink: "",
  fixedLinks: {},
  depositRate: 0.5,
  hstRate: 0,
};

/** True for a usable https payment link. Anything else counts as not set up. */
export function isPaymentLink(url: string | undefined): url is string {
  return typeof url === "string" && /^https:\/\/[a-z0-9.-]+\//i.test(url);
}
