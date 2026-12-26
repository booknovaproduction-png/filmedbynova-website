# Filmed by Nova website

React and TypeScript, built with Next.js (App Router) and exported as plain static files.
There is no server and no database. Forms post from the browser to Web3Forms.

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

## Analytics

- **Google Analytics 4** loads only after a visitor taps Allow, and only on filmedbynova.ca. The Measurement ID is in
  `src/data/site.ts`, the loading and consent code is in `src/lib/analytics.ts`, and events go through `src/lib/track.ts`.
- In GA4, keep **Enhanced measurement off** for this data stream. The site sends its own `page_view` and `form_start`, which
  would be counted twice, and outbound click tracking would send Google the Stripe link with the client's email in it.
- Addresses are stripped of everything but campaign tags before they are sent, because quote links carry a client's email.
- **Cloudflare Web Analytics** is switched on in Cloudflare, not in this repo.
- If either changes, or a new service starts receiving visitor data, update `src/app/(site)/privacy/page.tsx`.

## House rules

- Each page is published as a folder, so `src/app/(site)/pricing` becomes `/pricing/`. The build also writes small
  forwarding pages for the old `.html` addresses (`book.html`, `card.html` and so on), so old links and QR codes keep working.
- Server components by default. Add `"use client"` only where a component needs state or the browser.
- Style with CSS Modules and the tokens in `globals.css`. No inline colours, no extra UI libraries.
- Apple Human Interface Guidelines apply: tap targets at least 44 by 44 points, text at least 11 points,
  form fields at 16px so iOS does not zoom, nothing that takes over scrolling, and Reduce Motion is respected.
- The page must read correctly with JavaScript off. Content is never hidden waiting for a script.
- Keep it calm: one idea per section, one primary button per screen, motion only where it explains something.
