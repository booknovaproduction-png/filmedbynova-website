// Creates the Stripe side of booking: one product and one deposit Payment Link per package,
// plus the open "choose what you pay" link for custom quotes. Links are written to src/data/deposit-links.json.
//
//   STRIPE_SECRET_KEY=... npm run stripe:links
//
// Needs Node 22.18 or newer, which reads the .ts price list directly. The key is only read from the environment.
// A restricted key with write access to Products, Prices and Payment Links is enough.
// Safe to run again: a package keeps its link until its deposit changes, and then the old link is switched off.
// With a test key the links are test links. Never publish those.
import { readFile, writeFile } from "node:fs/promises";
import { catalog, depositFor } from "../src/data/pricing.ts";

const key = process.env.STRIPE_SECRET_KEY;
if (!key) {
  console.error("Set STRIPE_SECRET_KEY first. Nothing was changed.");
  process.exit(1);
}
const api = process.env.STRIPE_API_BASE ?? "https://api.stripe.com";
const file = new URL("../src/data/deposit-links.json", import.meta.url);
const SITE = "https://filmedbynova.ca";

async function stripe(method, path, params = {}) {
  const query = new URLSearchParams(params);
  const res = await fetch(`${api}/v1/${path}${method === "GET" ? `?${query}` : ""}`, {
    method,
    headers: { Authorization: `Bearer ${key}` },
    body: method === "GET" ? undefined : query,
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`Stripe ${method} ${path}: ${body.error?.message ?? res.status}`);
  return body;
}

async function allLinks() {
  const out = [];
  let after;
  do {
    const page = await stripe("GET", "payment_links", { active: "true", limit: "100", ...(after ? { starting_after: after } : {}) });
    out.push(...page.data);
    after = page.has_more ? page.data.at(-1).id : undefined;
  } while (after);
  return out;
}

const shared = {
  "line_items[0][quantity]": "1",
  "after_completion[type]": "redirect",
  "phone_number_collection[enabled]": "true",
  customer_creation: "always",
};

const existing = await allLinks();
const saved = {};

for (const need of catalog) {
  for (const group of need.groups) {
    for (const tier of group.tiers) {
      const deposit = depositFor(tier);
      if (deposit === null) continue;
      const cents = String(Math.round(deposit * 100));
      const mine = existing.filter((l) => l.metadata.nova_package === tier.value);
      let link = mine.find((l) => l.metadata.nova_deposit === cents);
      if (!link) {
        const monthly = group.medium === "monthly";
        const product = await stripe("POST", "products", {
          name: `Deposit · ${need.label} · ${group.kind} · ${tier.name}`,
          description: `50% deposit toward ${tier.price}${monthly ? " (first month)" : ""}. ${tier.bullets.join(". ")}.`,
        });
        const price = await stripe("POST", "prices", { product: product.id, currency: "cad", unit_amount: cents });
        link = await stripe("POST", "payment_links", {
          ...shared,
          "line_items[0][price]": price.id,
          "after_completion[redirect][url]": `${SITE}/book/?paid={CHECKOUT_SESSION_ID}`,
          "custom_text[submit][message]": "Your deposit goes toward the full price. If we can’t make your date, you get all of it back.",
          "payment_intent_data[description]": `Deposit · ${tier.value}`,
          "metadata[nova_package]": tier.value,
          "metadata[nova_deposit]": cents,
        });
        console.log(`created  $${deposit}  ${tier.value}`);
      }
      saved[tier.value] = { url: link.url, deposit };
      // Written as it goes, so a failure part-way keeps what is done.
      await writeFile(file, `${JSON.stringify(saved, null, 2)}\n`);
      for (const old of mine) if (old.id !== link.id) await stripe("POST", `payment_links/${old.id}`, { active: "false" });
    }
  }
}

let open = existing.find((l) => l.metadata.nova_package === "custom-quote");
if (!open) {
  const product = await stripe("POST", "products", { name: "Deposit · Custom quote" });
  const price = await stripe("POST", "prices", { product: product.id, currency: "cad", "custom_unit_amount[enabled]": "true" });
  open = await stripe("POST", "payment_links", {
    ...shared,
    "line_items[0][price]": price.id,
    "after_completion[redirect][url]": `${SITE}/deposit/?paid=1`,
    "metadata[nova_package]": "custom-quote",
  });
}

const links = Object.keys(JSON.parse(await readFile(file, "utf8"))).length;
console.log(`\n${links} package links are in src/data/deposit-links.json.`);
console.log(`Paste this into openLink in src/data/payments.ts:\n${open.url}`);
if (!open.livemode) console.log("\nThese are TEST links. Do not push them to main.");
