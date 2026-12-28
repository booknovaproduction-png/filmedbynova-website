// Every blog post. The newest goes first. Follow the "Filmed by Nova blog guidelines" when adding one.
import type { SketchName } from "@/components/art/sketches";
import { catalog, type NeedId } from "./pricing";

/** A photo: a small WebP and a large JPEG, from public/media or a full web address. Width and height are the large one's. */
export interface PostPhoto {
  small: string;
  large: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** Not our own work. The cover then shows its caption, so nobody takes it for ours. */
  stock?: boolean;
}

export type Block =
  | { kind: "p"; text: string }
  /** A paragraph with one link in it. */
  | { kind: "linked"; before: string; label: string; href: string; after: string }
  | { kind: "h2"; text: string }
  | { kind: "list"; items: { lead: string; text: string }[] }
  | { kind: "photos"; photos: PostPhoto[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  /** The useful thing worth a screenshot. */
  | { kind: "card"; title: string; items: string[] };

export interface Post {
  slug: string;
  /** Search title: 50 to 60 characters, ending in "| Filmed by Nova". */
  title: string;
  description: string;
  h1: { text: string; em: string };
  /** The title in one plain line, for lists and search data. */
  name: string;
  /** Publish date, as YYYY-MM-DD. */
  date: string;
  minutes: number;
  need: NeedId;
  /** The service page this post belongs to. */
  service: { slug: string; label: string };
  /** A photo of ours, or a line drawing when we have no real photo of that kind of work yet. */
  cover: PostPhoto | { sketch: SketchName };
  short: string[];
  body: Block[];
  closing: { text: string; em: string };
  closingNote: string;
}

/** Prices come from data/pricing.ts, so an old post never shows an old price. */
const price = (value: string): string => {
  const tier = catalog.flatMap((n) => n.groups).flatMap((g) => g.tiers).find((t) => t.value === value);
  if (!tier) throw new Error(`Unknown package: ${value}`);
  return tier.price;
};

const blouse: PostPhoto = { small: "/media/portrait-04620-640.webp", large: "/media/portrait-04620-1400.jpg", alt: "Smiling portrait in a cream ruffled blouse on a dark grey backdrop", caption: "White top, grey background.", width: 1400, height: 1750 };
const knit: PostPhoto = { small: "/media/portrait-04694-640.webp", large: "/media/portrait-04694-1400.jpg", alt: "Calm portrait in a rust off-the-shoulder knit on a black backdrop", caption: "Dark orange top, black background.", width: 1400, height: 1750 };
const teeGrey: PostPhoto = { small: "/media/portrait-04568-640.webp", large: "/media/portrait-04568-1400.jpg", alt: "Portrait in glasses and a plain white tee on a grey backdrop", caption: "White T-shirt on grey.", width: 1312, height: 1750 };
const teeRed: PostPhoto = { small: "/media/portrait-04924-640.webp", large: "/media/portrait-04924-1400.jpg", alt: "Portrait in glasses and a plain white tee on a bright red backdrop", caption: "White T-shirt on red.", width: 1312, height: 1750 };

const cookies: PostPhoto = { small: "/media/bakery-poster.webp", large: "/media/bakery-poster.jpg", alt: "Icing being piped onto a pink cookie", caption: "From a brand reel for a local cookie shop.", width: 720, height: 1280 };
const croissants: PostPhoto = { small: "/media/catering-poster.webp", large: "/media/catering-poster.jpg", alt: "Croissants and green grapes on a catering tray", caption: "From a brand reel for a catering company.", width: 720, height: 1280 };
const pour: PostPhoto = { small: "/media/photo-03630-640.webp", large: "/media/photo-03630.jpg", alt: "Bartender pouring blue drinks into gold cups", caption: "Drinks on the bar at a corporate summit.", width: 1280, height: 1600 };
const grinder: PostPhoto = { small: "/media/photo-03694-640.webp", large: "/media/photo-03694.jpg", alt: "Coffee grinder on a bar in warm light", caption: "A detail shot from a corporate summit.", width: 1280, height: 1600 };
const huddle: PostPhoto = { small: "/media/softball-poster.webp", large: "/media/softball-poster.jpg", alt: "A company softball team in a huddle with hands raised", caption: "A team huddle at a company softball day.", width: 1280, height: 720 };

/** A free photo from unsplash.com. Swap these for our own once we have listings and weddings to show. */
const unsplash = (id: string, by: string, alt: string, height = 933): PostPhoto => {
  const url = `https://images.unsplash.com/photo-${id}?q=75`;
  return { small: `${url}&w=640&fm=webp`, large: `${url}&w=1400&fm=jpg`, alt, caption: `Stock photo by ${by} on Unsplash.`, width: 1400, height, stock: true };
};
const listing = unsplash("1668911493514-2aeed8439227", "@3dottawa", "Modern living room with a grey sofa and large windows facing fall trees");
const simpleRoom = unsplash("1613082442324-62ef5249275e", "@lotusdnp", "Living room with two grey sofas and a fireplace");
const openRoom = unsplash("1638885930125-85350348d266", "@lotusdnp", "Bright open living room and kitchen with high ceilings");
const hands = unsplash("1672228141472-f0a6a62f8305", "@aniestla", "Bride and groom holding hands outdoors");
const path = unsplash("1721635513009-4bd5d277c437", "@jaakkoperala", "Bride and groom walking down a country path at sunset", 1812);
const reception = unsplash("1723832348140-a2d9eb1753b1", "@jkalen71", "Wedding reception table with candles under string lights", 1405);

export const posts: Post[] = [
  {
    slug: "brand-video-cost-gta",
    title: "Brand Video Cost in the GTA, Explained | Filmed by Nova",
    description: "Our brand video prices and what you get for each one, from 3 short clips to a full brand film, plus which package to start with if you’re new to video.",
    h1: { text: "What does a brand video cost", em: "in the GTA?" },
    name: "What does a brand video cost in the GTA?",
    date: "2026-12-28",
    minutes: 2,
    need: "brands",
    service: { slug: "brand-content", label: "Brand content" },
    cover: cookies,
    short: [
      `We charge ${price("Video · Social Media Content – Starter")} for 3 short clips and ${price("Video · Brand Film – Brand Story")} for a full brand film.`,
      "Most of the price comes down to time: the shoot, plus the editing after.",
      "If you’re new to video, start with a small package and build from there.",
    ],
    body: [
      { kind: "p", text: "If you’re thinking about getting a video for your business, price is probably your first question. Here’s what we charge and what you get. Other studios will be different, but this should give you an idea of what to expect." },
      { kind: "h2", text: "What do you get for each price?" },
      {
        kind: "table",
        head: ["Package", "What you get"],
        rows: [
          [`Starter, ${price("Video · Social Media Content – Starter")}`, "3 short clips from a 2-hour shoot at one location"],
          [`Growth, ${price("Video · Social Media Content – Growth")}`, "6 short clips from a shoot of up to 4 hours at 2 locations"],
          [`Brand Story, ${price("Video · Brand Film – Brand Story")}`, "A 60 to 90 second film and 3 shorter cuts, with an interview or voiceover"],
          [`Monthly, from ${price("Monthly Retainers – Content Creator")}`, "8 clips a month from 2 shoots"],
        ],
      },
      { kind: "h2", text: "What makes a video cost more?" },
      {
        kind: "list",
        items: [
          { lead: "A longer shoot.", text: "There’s more to film, and more footage to edit after." },
          { lead: "More locations.", text: "Every time we move, we have to pack up the gear and set up the lights again." },
          { lead: "Interviews.", text: "They need good audio and take longer to edit. They’re worth it if you want people to get to know you." },
          { lead: "A rush.", text: "If you need it within 48 hours, rush delivery is an add-on." },
        ],
      },
      { kind: "photos", photos: [cookies, croissants] },
      { kind: "h2", text: "Which one should you start with?" },
      { kind: "p", text: "If you haven’t done video before, I’d start with the short clips. Post them, see what your customers like, and go from there." },
      { kind: "p", text: "The brand film makes more sense when you need one main video that explains who you are, like for your homepage." },
      {
        kind: "card",
        title: "Before you ask for a quote",
        items: [
          "Where you want to post the video",
          "What you want people to know about you",
          "Who’s okay with being on camera",
          "A few things you’d like us to film",
          "A video you like, from any business",
          "When you need it",
        ],
      },
      { kind: "linked", before: "You can see our work and all the packages on the ", label: "brand content page", href: "/brand-content", after: "." },
    ],
    closing: { text: "Not sure which one", em: "you need?" },
    closingNote: "Tell us what your business does and where you want to post. We’ll help you pick the right package.",
  },
  {
    slug: "half-day-or-full-day-event-coverage",
    title: "Half-Day or Full-Day Event Coverage? | Filmed by Nova",
    description: "How to choose between half-day and full-day event coverage, with a sample 4-hour schedule, our prices and a list of what to send us before the event.",
    h1: { text: "Half-day or full-day", em: "event coverage?" },
    name: "Half-day or full-day event coverage?",
    date: "2026-12-28",
    minutes: 2,
    need: "events",
    service: { slug: "events", label: "Events" },
    cover: pour,
    short: [
      "If the main part of your event fits in 4 hours, a half day is enough.",
      "If it starts in the morning and goes into the evening, book the full day.",
      "If you’re not sure, send us your schedule and we’ll help you choose.",
    ],
    body: [
      { kind: "p", text: "The easiest way to choose is to look at your schedule. Write down the parts you really want on video, then check how far apart they are." },
      { kind: "h2", text: "When is a half day enough?" },
      { kind: "p", text: "A half day works well for a launch, a party, or a talk with drinks after. For example, if your event starts at 6, the 4 hours could look like this." },
      {
        kind: "table",
        head: ["Time", "What we film"],
        rows: [
          ["5:00", "The room and the details before guests arrive"],
          ["6:00", "Guests arriving"],
          ["7:00", "Speeches and the crowd"],
          ["8:00", "People eating, drinking and talking"],
          ["9:00", "We wrap up"],
        ],
      },
      { kind: "h2", text: "When do you need the full day?" },
      { kind: "p", text: "Book the full day if there’s a lot of time between the parts that matter, like a conference with a morning talk and an evening reception. It’s also a good choice if you want to show the whole event coming together." },
      { kind: "photos", photos: [grinder, huddle] },
      { kind: "p", text: "Either way, I like to get there before the guests do. It gives me time to film the room and the details while it’s still empty." },
      { kind: "h2", text: "What does each one cost?" },
      {
        kind: "table",
        head: ["Coverage", "Price"],
        rows: [
          ["Half-day video, with a 3 to 4 minute reel", price("Video · Events & Corporate – Half Day")],
          ["Full-day video, with a 5 to 7 minute film", price("Video · Events & Corporate – Full Day")],
          ["2 hours of photos", price("Photo · Events – 2-Hour Coverage")],
          ["Half day of video and photos together", price("Film + Stills Bundles – Event Bundle")],
        ],
      },
      {
        kind: "card",
        title: "What to send us before the event",
        items: [
          "Your schedule, with times",
          "The moments you really want filmed",
          "The names of the key people",
          "A contact person for the day",
          "Parking and load-in info",
          "Anyone who doesn’t want to be filmed",
        ],
      },
      { kind: "linked", before: "You can watch some of our event videos on the ", label: "events page", href: "/events", after: "." },
    ],
    closing: { text: "Still not sure?", em: "Send us your schedule." },
    closingNote: "We’ll take a look and tell you which one makes sense. We reply within a day.",
  },
  {
    slug: "real-estate-photos-video-or-both",
    title: "Real Estate Photos, Video or Both? | Filmed by Nova",
    description: "When photos are enough for a listing, when a walkthrough video is worth adding, what each one costs, and when a monthly plan makes sense for an agent.",
    h1: { text: "Does your listing need", em: "photos, video or both?" },
    name: "Does your listing need photos, video or both?",
    date: "2026-12-28",
    minutes: 2,
    need: "realestate",
    service: { slug: "real-estate", label: "Real estate" },
    cover: listing,
    short: [
      "Photos are enough for a smaller place with a simple layout.",
      "Add video if it’s a bigger home, or if the layout is hard to show in photos.",
      "If you list regularly, the monthly plan costs less than booking each video.",
    ],
    body: [
      { kind: "p", text: "Every listing needs photos. Video is the part you have to decide on, and it depends on the property and how you plan to market it. Here’s how I’d look at it." },
      { kind: "h2", text: "When are photos enough?" },
      { kind: "p", text: "For a smaller condo, a rental, or a home with a simple layout, good photos usually show people what they need to see. They’re also the quickest option, since you get them within 48 hours." },
      { kind: "h2", text: "When is video worth adding?" },
      {
        kind: "list",
        items: [
          { lead: "It’s a bigger home.", text: "A walkthrough shows how the rooms connect, which is hard to do in photos." },
          { lead: "The layout is a selling point.", text: "Open floors, high ceilings and finished basements are easier to understand on video." },
          { lead: "Your buyers may be out of town.", text: "They can get a feel for the place before they book a showing." },
          { lead: "You’re posting it on social media.", text: "You can use the video on your own page, not just on the listing." },
        ],
      },
      { kind: "photos", photos: [simpleRoom, openRoom] },
      { kind: "p", text: "Photos are enough for a room like the first one. In the second, the living room, kitchen and high ceiling all connect, and a video shows that better." },
      { kind: "h2", text: "What does each one cost?" },
      {
        kind: "table",
        head: ["Package", "What you get"],
        rows: [
          [`Photos, ${price("Photo · Real Estate – Standard")}`, "25 edited photos, up to 2,000 sq ft, within 48 hours"],
          [`Photos, ${price("Photo · Real Estate – Premium")}`, "40 edited photos, up to 3,500 sq ft, within 48 hours"],
          [`Video, ${price("Video · Real Estate – Standard")}`, "Interior walkthrough, up to 3,000 sq ft, the same week"],
          [`Video, ${price("Video · Real Estate – Premium")}`, "Interior and exterior, up to 5,000 sq ft, within 48 hours"],
        ],
      },
      { kind: "p", text: "We can do photos and video at the same shoot, so your seller only has to get the house ready once." },
      { kind: "h2", text: "When does a monthly plan make sense?" },
      { kind: "p", text: `If you need about 3 videos a month or more. The monthly plan is ${price("Monthly Retainers – Real Estate Agent")} for 4 property videos, with interior and exterior footage and priority 48-hour turnaround. It covers homes up to 3,000 sq ft, and we quote bigger ones separately. If you only list once in a while, book them one at a time.` },
      {
        kind: "card",
        title: "What to send us",
        items: [
          "The address",
          "The size in square feet",
          "Photos, video or both",
          "When you want the listing to go live",
          "How we get in, like a lockbox or the seller",
        ],
      },
      { kind: "linked", before: "You can see all the packages on the ", label: "real estate page", href: "/real-estate", after: "." },
    ],
    closing: { text: "Have a listing", em: "coming up?" },
    closingNote: "Send us the address, the size and when you need everything. We reply within a day.",
  },
  {
    slug: "questions-to-ask-a-wedding-videographer",
    title: "What to Ask a Wedding Videographer | Filmed by Nova",
    description: "The main questions to ask a wedding videographer before you book, with our own answers on hours, delivery, deposits, changes and moving your date.",
    h1: { text: "What to ask a wedding videographer", em: "before you book." },
    name: "What to ask a wedding videographer before you book",
    date: "2026-12-28",
    minutes: 2,
    need: "weddings",
    service: { slug: "weddings", label: "Weddings" },
    cover: hands,
    short: [
      "Look at their work and make sure you like their style.",
      "Ask who will be filming on the day.",
      "Make sure the hours, delivery date and deposit are in writing.",
    ],
    body: [
      { kind: "p", text: "Your videographer is going to be around you for most of the day. So you want to like their work, but you also want to feel comfortable with them. These questions will help with both." },
      { kind: "h2", text: "What should you ask about their work?" },
      { kind: "p", text: "Ask to see a full video, so you get a real idea of how they film and edit. It’s also good to ask how they handle things like rain, or a ceremony that starts late." },
      { kind: "p", text: "For us, I’m still building my wedding portfolio, so there are no wedding films on the site yet. You can watch some of my personal films to get a feel for my style." },
      { kind: "h2", text: "What should be in writing?" },
      { kind: "p", text: "Everything about the booking. Here are the main questions to ask, with our answers." },
      {
        kind: "table",
        head: ["Question", "Our answer"],
        rows: [
          ["How many hours do we get?", "Up to 8 hours with Standard, or the full day with Premium."],
          ["When do we get the film?", "Within 8 weeks, or 2 weeks with Premium."],
          ["How much is the deposit?", "50% to hold your date. The rest is due when we deliver."],
          ["Can we ask for changes?", "Yes, one round of changes within 14 days of delivery."],
          ["What if we have to move the date?", "Let us know at least 14 days ahead. If we’re free on the new date, your deposit moves over."],
        ],
      },
      { kind: "photos", photos: [path, reception] },
      { kind: "h2", text: "Should you book photo and video together?" },
      { kind: "p", text: `It makes planning easier, since you’re only dealing with one team. It also costs less with us. A wedding film and photos together are ${price("Film + Stills Bundles – Wedding Bundle")}, which saves you $400.` },
      {
        kind: "card",
        title: "What to have ready when we talk",
        items: [
          "Your date and venue",
          "A rough schedule for the day",
          "If the ceremony and reception are at the same place",
          "The moments that matter most to you",
          "Other vendors you’ve booked, like a photographer or DJ",
          "A wedding video you like",
        ],
      },
      { kind: "linked", before: "You can watch my films and see all the prices on the ", label: "weddings page", href: "/weddings", after: "." },
    ],
    closing: { text: "Have a question", em: "for us?" },
    closingNote: `Send us your date and anything you want to ask. Wedding films start at ${price("Video · Weddings – Standard")}, and we reply within a day.`,
  },
  {
    slug: "what-to-wear-for-a-headshot",
    title: "What to Wear for a Headshot: 2 Looks | Filmed by Nova",
    description: "How to pick two tops for your headshot session, how the background changes the look, and a simple checklist for the night before your shoot.",
    h1: { text: "What to wear", em: "for your headshots." },
    name: "What to wear for your headshots",
    date: "2026-12-28",
    minutes: 2,
    need: "portraits",
    service: { slug: "headshots", label: "Headshots" },
    cover: blouse,
    short: [
      "Bring two tops: one for work and one that’s more casual.",
      "Go with solid colours, and skip big logos and small patterns.",
      "Pick two different colours so the photos don’t look the same.",
      "Make sure they fit well and you feel comfortable in them.",
    ],
    body: [
      { kind: "p", text: "A headshot is mostly from the chest up, so you really only need to think about your top. You get up to 2 looks in our headshot session, and here’s how I’d pick them." },
      { kind: "h2", text: "What should the first look be?" },
      { kind: "p", text: "Wear what you’d normally wear to meet a client. If that’s a blazer, go with the blazer. If you usually wear a T-shirt, a clean one that fits well is fine. You want to look like yourself, so people recognize you when they meet you." },
      { kind: "h2", text: "What should the second look be?" },
      { kind: "p", text: "Go for something that looks clearly different from the first one. A different colour helps the most. You can also change the neckline or add a jacket." },
      { kind: "photos", photos: [blouse, knit] },
      { kind: "p", text: "The first one is bright and friendly. The second one is darker and more serious. Having both gives you options for different places." },
      {
        kind: "table",
        head: ["Where you’ll use it", "What to wear"],
        rows: [
          ["LinkedIn or a company page", "Your work look"],
          ["Your own website", "What clients usually see you in"],
          ["Instagram", "Your casual look"],
          ["A speaker bio", "Something dark and simple"],
        ],
      },
      { kind: "h2", text: "Does the background matter?" },
      { kind: "p", text: "Yes, it makes a big difference. Here’s a plain white T-shirt on two different backgrounds." },
      { kind: "photos", photos: [teeGrey, teeRed] },
      { kind: "p", text: "Plain tops work with almost any background, so they’re a safe choice. Just try not to wear the same colour as the background, because you’ll blend in." },
      {
        kind: "card",
        title: "The night before",
        items: [
          "Two tops, ironed and on hangers",
          "One extra top, just in case",
          "A lint roller and a comb",
          "Your glasses, if you wear them",
          "A headshot you like, saved on your phone",
        ],
      },
      { kind: "h2", text: "Is an hour enough for two looks?" },
      { kind: "p", text: "Yes. It can take a few minutes to get comfortable in front of the camera, so start with the outfit you feel best in. Then we’ll switch to the second one." },
      { kind: "linked", before: "You can see more portraits and all the prices on the ", label: "headshots page", href: "/headshots", after: "." },
    ],
    closing: { text: "Not sure", em: "what to bring?" },
    closingNote: `Bring a few options and we’ll pick together. A headshot session is an hour and ${price("Photo · Portraits & Headshots – Headshot")}, with up to 2 looks. You get 8 edited images within 5 days.`,
  },
];

export const postBySlug = (slug: string): Post | undefined => posts.find((p) => p.slug === slug);
export const postsForService = (slug: string): Post[] => posts.filter((p) => p.service.slug === slug);

/** "2026-12-28" as "December 28, 2026". */
export function postDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
