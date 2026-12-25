# Filmed by Nova website

React and TypeScript, built with Next.js (App Router) and exported as plain static files.
There is no server and no database. Enquiry forms post from the browser to Web3Forms.

## Bookings and enquiries

- **Booking:** pick a package, fill one short form, pay the 50% deposit on a Stripe Payment Link. The email
  "New booking, deposit paid" is only sent once Stripe returns the client to `/book/?paid=…`. If they close the tab
  before that, the Stripe payment still carries the package, date and place as its reference, so check Stripe too.
- **Enquiry:** questions, custom quotes and per-person prices use a separate form and arrive as "New enquiry".
- **Stripe setup:** `STRIPE_SECRET_KEY=... npm run stripe:links` creates every link and writes `src/data/deposit-links.json`.
  Run it again after changing a price. A package without a current link still takes bookings: they arrive as
  "New booking, deposit not paid yet" and you send the payment link by hand.

## Commands

Run these from the `web` folder.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

```bash
npm run typecheck
```

`npm run build` writes the finished site to `web/out`. `npm run preview` serves that folder locally.

## Where things live

| Path | What it holds |
| --- | --- |
| `src/app` | One folder per page. `(site)` pages share the header and footer. `card` stands alone. |
| `src/components` | React components, each with its own `*.module.css` beside it. |
| `src/data` | All content that changes: prices, films, photos, questions, service pages. |
| `src/lib` | Small helpers with no markup. |
| `src/app/globals.css` | Colour, type and spacing tokens, plus shared classes such as `btn`, `wrap`, `h2`, `tlink`, `field`. |
| `scripts/sync-media.mjs` | Copies films and photos from the repo's upload folders into `public/media` before each build. |

To change a price, edit `src/data/pricing.ts`. Every page reads from it.

## House rules

- Each page is published as a folder, so `src/app/(site)/pricing` becomes `/pricing/`. The build also writes small
  forwarding pages for the old `.html` addresses (`book.html`, `card.html` and so on), so old links and QR codes keep working.
- Server components by default. Add `"use client"` only where a component needs state or the browser.
- Style with CSS Modules and the tokens in `globals.css`. No inline colours, no extra UI libraries.
- Apple Human Interface Guidelines apply: tap targets at least 44 by 44 points, text at least 11 points,
  form fields at 16px so iOS does not zoom, nothing that takes over scrolling, and Reduce Motion is respected.
- The page must read correctly with JavaScript off. Content is never hidden waiting for a script.
- Keep it calm: one idea per section, one primary button per screen, motion only where it explains something.
