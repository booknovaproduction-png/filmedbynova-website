# Filmed by Nova website: project context

Business and infrastructure context for anyone working on this site. For the code itself (commands, folders, house rules), read `web/README.md` first.

## The business

- **Filmed by Nova** is a video and photo studio in Mississauga, serving the GTA. It was formerly called Nova Production.
- **Founder:** Joniel "J" Chisholm. The site is business-first: J appears as Founder, and the services lead.
- **Instagram:** @filmedbynova
- **Email:** hello@filmedbynova.ca. It forwards to booknovaproduction@gmail.com.
- **Who it's for:** brands and small businesses, events and corporate, weddings, real estate agents, and portraits/headshots.
- **Brand:**
  - Colours: near-black #0A0A0A, gold #C9A84C, light gold #E8C96A.
  - Type: Inter, plus Instrument Serif italic for accents.
  - Logo: four-point star.
  - Slogan: "Find the light. Tell the story."
  - Tagline: "Films · Stills · Stories".

## How the site ships

- **Repo:** `booknovaproduction-png/filmedbynova-website`. Pushing to `main` runs the GitHub Actions workflow "Publish filmedbynova.ca", which builds `web/` and deploys it to GitHub Pages.
- **Two people work on this repo:** J and his brother. Always pull before starting, and keep each commit to one change.
- **Media:** films and photos are uploaded to the root folders `1/`, `2/`, `3/` and `DSC*.jpg`. `web/scripts/sync-media.mjs` copies them into `public/media` at build time.
- **Old links:** `/card.html` and `/book.html` must keep working. Printed QR codes and J's e-business card point at `filmedbynova.ca/card.html`.

## Domain, DNS and email (don't break these)

- **Registrar and DNS:**
  - The domain filmedbynova.ca is registered at Porkbun.
  - **DNS has been hosted at Cloudflare since Dec 2026**, so make DNS changes in Cloudflare, not Porkbun.
- **Website records:**
  - Four A records at the apex: 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153.
  - `www` is a CNAME to `booknovaproduction-png.github.io`.
- **Email forwarding (keep these):**
  - MX `fwd1.porkbun.com` (priority 10) and `fwd2.porkbun.com` (priority 20).
  - TXT `v=spf1 include:_spf.porkbun.com ~all`.
  - Removing them breaks hello@filmedbynova.ca.
- **Booking and enquiry forms:**
  - They post to **Web3Forms**. The access key in the code is public by design.
  - Subjects separate them: "New booking, deposit paid", "New booking, deposit not paid yet" and "New enquiry".
  - Submissions go to booknovaproduction@gmail.com. A Gmail filter keeps them out of spam.

## Payments and terms

These must match the service agreement and the pricing pages.

- **Prices:**
  - `web/src/data/pricing.ts` is the single source of truth.
  - All prices are in CAD and are introductory 2026 rates.
  - J is **not HST registered**, so no tax is added.
- **Deposit and balance:** a 50% deposit holds the date. The balance is due on delivery, and files are released once it's paid.
- **Revisions:** every package includes **one round of revisions, requested within 14 days of delivery**.
- **Rescheduling:** with at least 14 days' notice, the deposit moves to the new date if it's available.
- **Travel:** included within the GTA. Outside the GTA it's quoted separately.
- **Ownership:** clients can use what's delivered on their website, socials and ads, with no expiry. Filmed by Nova keeps the copyright and may use the work in its portfolio unless the client opts out before the shoot.
- **Booking:** clients pay the 50% deposit when they book, before we confirm the date. If we can’t make the date, they pick another or get the full deposit back. Monthly packages take 50% of the first month.
- **Payment methods:**
  - Card through Stripe (account "filmedbynova.ca", using payment links).
  - E-Transfer to joneilchisholm12@gmail.com.
  - Cash.

## Content rules

- **Don't name clients on the site** unless J says they've given the OK.
  - The coffee bar reel is described as "a mobile coffee bar at a corporate summit". Don't call it NBA.
  - Avoid stills or frames that show NBA logos, "Partner Summit" branding or recognizable public figures.
- **Weddings:** J is still building his wedding portfolio. Describe wedding work honestly.
- **Booking order:** step one of booking, and the pricing tabs, follow the category order in `pricing.ts`: brands, events, real estate, weddings, portraits.

## Decisions log

- **2026-12-15:**
  - Added delivery times to every package.
  - Added the one-revision rule.
  - Added a **Brand Story** package: $1,400 for a 60–90 sec brand film, 3 cut-downs, a half-day shoot at up to 2 locations, and interview or voiceover, delivered in 2 weeks.
  - Added FAQ answers on ownership and on the balance and rescheduling.
  - Moved real estate ahead of weddings.
- **Dec 2026:**
  - Moved DNS from Porkbun to Cloudflare.
  - Hosting moved from Netlify to GitHub Pages earlier, to avoid the "Powered by Netlify" badge.

## Open items

- Real client quotes from SNU, Asume, Little Rose Cookie Co. and MOA. Only use them with each client's OK.
- A behind-the-scenes photo of J on set.
- Real estate footage. There's no property work yet, so don't fake any.
