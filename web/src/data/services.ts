// The five service pages: weddings, events, brand content, real estate and headshots.
// The words are the studio's own. Prices shown as figures come from data/pricing.ts.
import type { Question } from "./faq";
import type { FilmId } from "./films";
import { catalog, needById, type Medium, type NeedId } from "./pricing";
import { eventStills, portraits, type Still } from "./stills";

export type ServiceSlug = "weddings" | "events" | "brand-content" | "real-estate" | "headshots";

/** A heading in two parts. The second part is set in the gold italic. */
export interface Rich {
  text: string;
  em: string;
}

/** One figure under the page heading, such as "Wedding films from" and "$1,400". */
export interface Fact {
  label: string;
  value: string;
}

export interface ServiceWork {
  kicker: string;
  heading: Rich;
  /** A line under the heading. Empty when there is nothing to add. */
  note: string;
  films: FilmId[];
  stills: Still[];
  /** A small heading over the photos. Empty when the photos need none. */
  stillsHeading: string;
}

export interface ServicePage {
  /** The address: /weddings, published as /weddings/. */
  slug: ServiceSlug;
  /** The price list this page shows. */
  need: NeedId;
  /** Its name in menus and in "We also shoot". */
  nav: string;
  /** Its name in the breadcrumb. */
  crumb: string;
  /** The browser title. */
  title: string;
  /** The search result description. */
  description: string;
  /** The service name for search engines. */
  service: string;
  /** The kinds of work for search engines. */
  types: string[];
  h1: Rich;
  lede: string;
  facts: Fact[];
  /** Films and photos to show, or null when there is no work of this kind yet. */
  work: ServiceWork | null;
  pricesHeading: Rich;
  /** The closing heading above the last Book button. */
  closing: Rich;
  faq: Question[];
}

const amount = (price: string): number => Number(price.replace(/[^0-9.]/g, ""));

/** The lowest price in a need, for one medium or for all of it, as written in the catalog. */
function lowest(need: NeedId, medium?: Medium): string {
  const tiers = needById(need).groups.filter((g) => !medium || g.medium === medium).flatMap((g) => g.tiers);
  const first = tiers[0];
  if (!first) throw new Error(`No ${medium ?? "priced"} packages for ${need}`);
  return tiers.reduce((low, t) => (amount(t.price) < amount(low.price) ? t : low), first).price;
}

/** One package's price with its unit, such as "$900 / month". */
function priceOf(value: string): string {
  const tier = catalog.flatMap((n) => n.groups).flatMap((g) => g.tiers).find((t) => t.value === value);
  if (!tier) throw new Error(`Unknown package: ${value}`);
  return tier.small ? `${tier.price} ${tier.small}` : tier.price;
}

export const servicePages: ServicePage[] = [
  {
    slug: "weddings",
    need: "weddings",
    nav: "Weddings",
    crumb: "Weddings",
    title: "Wedding Videographer & Photographer Mississauga · Filmed by Nova",
    description: "Wedding films from $1,400 and wedding day photography at $1,600 in Mississauga and across the GTA. Every price is listed. We reply within a day.",
    service: "Wedding videography and photography",
    types: ["Wedding videography", "Wedding photography", "Engagement photography"],
    h1: { text: "Wedding films and photographs", em: "in Mississauga and the GTA." },
    lede: "We film and photograph weddings across the GTA. Wedding films start at $1,400. Wedding day photography is $1,600 and an engagement session is $375. Book film and photos together and save $400.",
    facts: [
      { label: "Wedding films from", value: lowest("weddings", "video") },
      { label: "Wedding day photos", value: priceOf("Photo · Weddings & Couples – Wedding Day") },
      { label: "Film + photos", value: lowest("weddings", "both") },
      { label: "We reply", value: "Within a day" },
    ],
    work: {
      kicker: "How we shoot",
      heading: { text: "No wedding films here yet.", em: "This is how we shoot." },
      note: "These are personal films, shot and graded in-house. They show how we handle light, movement and colour.",
      films: ["world", "life", "night"],
      stills: [],
      stillsHeading: "",
    },
    pricesHeading: { text: "Wedding prices,", em: "in plain sight." },
    closing: { text: "Tell us about", em: "your day." },
    faq: [
      { q: "How much does a wedding videographer cost in Mississauga?", a: "Our wedding films start at $1,400. That covers up to 8 hours, a 4 to 6 minute highlight film and a ceremony edit. Premium is $2,200 for the full day, with the ceremony and the speeches." },
      { q: "Can you film and photograph the same wedding?", a: "Yes. The Wedding Bundle is $2,600. It pairs the Standard wedding film with Wedding Day photos and saves $400 over booking them apart." },
      { q: "How much is wedding photography?", a: "Wedding Day photography is $1,600. You get up to 6 hours of coverage and 300 or more edited images, in an online gallery within 4 weeks." },
      { q: "Do you shoot engagements?", a: "Yes. An engagement session is $375. It runs 2 hours across 2 locations. You get 40 edited images in an online gallery within 2 weeks." },
      { q: "Do you travel outside Mississauga?", a: "We shoot across the GTA. Further out is fine too. We quote travel separately." },
      { q: "How do we hold our date?", a: "Pick a package, choose your date and pay a 50% deposit. It goes toward the full price. We confirm within a day, and if we can’t make your date you get the deposit back." },
    ],
  },
  {
    slug: "events",
    need: "events",
    nav: "Events",
    crumb: "Events",
    title: "Event Videographer & Photographer Mississauga · Filmed by Nova",
    description: "Event video from $750 and event photography from $350 in Mississauga and across the GTA. Launches, conferences, parties and company days. Every price is listed.",
    service: "Event videography and photography",
    types: ["Event videography", "Event photography", "Corporate video production"],
    h1: { text: "Event video and photography", em: "in Mississauga and the GTA." },
    lede: "Launches, conferences, parties and company days. Video starts at $750 for a half day. Photography starts at $350 for two hours. Highlight reels arrive within 2 weeks.",
    facts: [
      { label: "Event video from", value: lowest("events", "video") },
      { label: "Event photos from", value: lowest("events", "photo") },
      { label: "Video + photos", value: lowest("events", "both") },
      { label: "We reply", value: "Within a day" },
    ],
    work: {
      kicker: "Recent events",
      heading: { text: "Three events,", em: "cut short." },
      note: "",
      films: ["coffee", "market", "softball"],
      stills: eventStills,
      stillsHeading: "Stills from the summit",
    },
    pricesHeading: { text: "Event prices,", em: "in plain sight." },
    closing: { text: "Tell us about", em: "your event." },
    faq: [
      { q: "How much does event videography cost in Mississauga?", a: "A half day is $750. That covers up to 4 hours and a 3 to 4 minute highlight reel. A full day is $1,400, with up to 8 hours and a 5 to 7 minute recap film." },
      { q: "How much is event photography?", a: "Two hours is $350, with 75 or more edited images. A half day is $650, with 150 or more." },
      { q: "How fast do we get the video and photos?", a: "Highlight reels arrive within 2 weeks. The 2-hour photo gallery arrives within 1 week. Half day photo coverage includes 10 sneak peeks within 48 hours." },
      { q: "Can one booking cover video and photos?", a: "Yes. The Event Bundle is $1,200 for a half day of both. It saves $200 over booking them apart." },
      { q: "Where do you shoot?", a: "We’re based in Mississauga and we shoot across the GTA. Further out is fine too. We quote travel separately." },
      { q: "How do we book a date?", a: "Pick a package, choose your date and pay a 50% deposit. It goes toward the full price. We confirm within a day, and if we can’t make your date you get the deposit back." },
    ],
  },
  {
    slug: "brand-content",
    need: "brands",
    nav: "Brand content",
    crumb: "Brand content",
    title: "Brand Video & Social Media Content Mississauga · Filmed by Nova",
    description: "Short-form video from $350, brand photography from $500 and monthly content from $1,000 for businesses in Mississauga and the GTA. Every price is listed.",
    service: "Brand video and social media content",
    types: ["Social media video production", "Brand photography", "Product photography", "Monthly content retainer"],
    h1: { text: "Brand video and social content", em: "for GTA businesses." },
    lede: "Reels, TikToks, Shorts and the photographs your website needs. Short-form video starts at $350 for three clips. Brand photography starts at $500. Want new content every month? Retainers start at $1,000.",
    facts: [
      { label: "Short-form video from", value: lowest("brands", "video") },
      { label: "Brand photos from", value: lowest("brands", "photo") },
      { label: "Monthly from", value: lowest("brands", "monthly") },
      { label: "We reply", value: "Within a day" },
    ],
    work: {
      kicker: "Recent work",
      heading: { text: "Reels for the way", em: "people scroll." },
      note: "",
      films: ["bakery", "catering", "talking"],
      stills: [],
      stillsHeading: "",
    },
    pricesHeading: { text: "Content prices,", em: "in plain sight." },
    closing: { text: "Tell us about", em: "your brand." },
    faq: [
      { q: "How much does social media video cost?", a: "Starter is $350 for 3 short clips from a 2-hour shoot. Growth is $650 for 6 clips across 2 locations, with caption and audio suggestions." },
      { q: "Do you offer monthly content?", a: "Yes. Content Creator is $1,000 a month for 8 clips and 2 shoots. Brand Partner is $1,800 a month for 16 clips, 4 shoots and a monthly strategy call." },
      { q: "Do you shoot brand and product photos?", a: "Yes. Essentials is $500 for up to 2 hours and 12 edited images. Signature is $850 for up to 4 hours and 20 images, with a shot list planned with you." },
      { q: "Do you make longer brand films?", a: "Yes. Brand Story is $1,400 for a 60 to 90 second brand film plus 3 short cut-downs for socials, from a half-day shoot at up to 2 locations with an interview or voiceover. It arrives within 2 weeks." },
      { q: "Can we get video and photos in one booking?", a: "Yes. The Brand Bundle is $1,300. It pairs a Signature photo session with 6 short clips and saves $200." },
      { q: "Where do you shoot?", a: "We’re based in Mississauga and we shoot across the GTA. Further out is fine too. We quote travel separately." },
      { q: "How do we get started?", a: "Pick a package, choose your date and pay a 50% deposit. It goes toward the full price. We confirm within a day, and if we can’t make your date you get the deposit back." },
    ],
  },
  {
    slug: "real-estate",
    need: "realestate",
    nav: "Real estate",
    crumb: "Real estate",
    title: "Real Estate Video & Photography Mississauga · Filmed by Nova",
    description: "Listing photos from $199 with 48-hour delivery and walkthrough video from $300 in Mississauga and across the GTA. A monthly plan for agents is $900.",
    service: "Real estate photography and video",
    types: ["Real estate photography", "Real estate videography", "Listing walkthrough video"],
    h1: { text: "Real estate video and photos", em: "for GTA listings." },
    lede: "Listing photos start at $199 and arrive in 48 hours. Walkthrough video starts at $300 and arrives the same week. For agents with regular listings there’s a monthly plan at $900.",
    facts: [
      { label: "Listing photos from", value: lowest("realestate", "photo") },
      { label: "Walkthrough video from", value: lowest("realestate", "video") },
      { label: "Photo delivery", value: "48 hours" },
      { label: "Agent plan", value: priceOf("Monthly Retainers – Real Estate Agent") },
    ],
    work: null,
    pricesHeading: { text: "Listing prices,", em: "in plain sight." },
    closing: { text: "Tell us about", em: "the listing." },
    faq: [
      { q: "How much does real estate photography cost in Mississauga?", a: "Standard is $199 for homes up to 2,000 square feet, with 25 edited photos. Premium is $279 for up to 3,500 square feet, with 40 edited photos." },
      { q: "How fast are listing photos delivered?", a: "Within 48 hours, on both photo packages." },
      { q: "Do you shoot walkthrough video?", a: "Yes. Standard is $300 for an interior walkthrough up to 3,000 square feet, delivered the same week. Premium is $500. It adds exterior footage, covers up to 5,000 square feet and arrives in 48 hours." },
      { q: "Is there a plan for agents?", a: "Yes. $900 a month covers 4 property videos, interior and exterior, with priority 48-hour turnaround." },
      { q: "Where do you shoot?", a: "We’re based in Mississauga and we shoot across the GTA. Further out is fine too. We quote travel separately." },
      { q: "How do I book a listing?", a: "Pick a package, add the address and date, and pay a 50% deposit. We confirm within a day, and if we can’t make your date you get the deposit back." },
    ],
  },
  {
    slug: "headshots",
    need: "portraits",
    nav: "Headshots",
    crumb: "Headshots",
    title: "Headshots & Portrait Photographer Mississauga · Filmed by Nova",
    description: "Professional headshots at $175 and portrait sessions at $325 in Mississauga and the GTA. Team headshots are $95 a person. Edited images within 5 days.",
    service: "Headshot and portrait photography",
    types: ["Headshot photography", "Portrait photography", "Corporate team headshots"],
    h1: { text: "Headshots and portraits", em: "in Mississauga." },
    lede: "A headshot session is 30 minutes and $175. You get 5 edited images within 5 days. A full portrait session is $325. Teams of five or more are $95 a person.",
    facts: [
      { label: "Headshot session", value: priceOf("Photo · Portraits & Headshots – Headshot") },
      { label: "Portrait session", value: priceOf("Photo · Portraits & Headshots – Portrait Session") },
      { label: "Team headshots", value: priceOf("Photo · Portraits & Headshots – Team headshots") },
      { label: "Headshot delivery", value: "Within 5 days" },
    ],
    work: {
      kicker: "Recent portraits",
      heading: { text: "Four people,", em: "four kinds of light." },
      note: "",
      films: [],
      stills: portraits,
      stillsHeading: "",
    },
    pricesHeading: { text: "Portrait prices,", em: "in plain sight." },
    closing: { text: "Tell us who", em: "we’re photographing." },
    faq: [
      { q: "How much is a professional headshot in Mississauga?", a: "$175. The session is 30 minutes with one look. You get 5 edited high-res images within 5 days." },
      { q: "What’s in a portrait session?", a: "An hour, up to 3 looks and up to 2 locations. You get 15 edited high-res images. It’s $325." },
      { q: "Do you shoot team headshots?", a: "Yes. Team headshots are $95 a person, with a minimum of 5 people." },
      { q: "Where do you shoot?", a: "We’re based in Mississauga and we shoot across the GTA. Further out is fine too. We quote travel separately." },
      { q: "How do I book a session?", a: "Pick a package, choose your date and pay a 50% deposit. It goes toward the full price. We confirm within a day, and if we can’t make your date you get the deposit back." },
    ],
  },

];

export function servicePageBySlug(slug: string): ServicePage | undefined {
  return servicePages.find((p) => p.slug === slug);
}

/** The four steps from first message to delivery. Every service page shows them. */
export const serviceSteps: { title: string; text: string }[] = [
  { title: "Pick a package", text: "Every price is listed. Nothing fits? Ask us for a quote." },
  { title: "Book your date", text: "Choose the day and pay a 50% deposit. It goes toward the full price." },
  { title: "We confirm within a day", text: "You get a simple agreement and we plan the shoot together." },
  { title: "We shoot, cut and grade", text: "Then the files are yours, with one round of revisions included. Need them fast? Add 48-hour rush delivery." },
];

/** The line under every service page's price list. */
export const servicePriceNote = "Prices are in Canadian dollars. Pick a package to book it with a 50% deposit, which goes toward the full price.";

// The sentences above quote prices in words, and those cannot be read from the catalog.
// This stops the build if one of them names a dollar figure the page's price list no longer has.
for (const page of servicePages) {
  const tiers = needById(page.need).groups.flatMap((g) => g.tiers);
  const known = new Set(tiers.flatMap((t) => [t.price, t.save]));
  const prose = [page.description, page.lede, ...page.faq.map((f) => f.a)].join(" ");
  for (const figure of prose.match(/\$[\d,]*\d/g) ?? []) {
    if (!known.has(figure)) throw new Error(`data/services.ts: the ${page.slug} page says ${figure}, which is not a price in data/pricing.ts`);
  }
}
