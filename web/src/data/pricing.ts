// Every package and price on the site. Change a price here and it changes everywhere.
export type NeedId = "brands" | "events" | "weddings" | "realestate" | "portraits";
export type Medium = "video" | "photo" | "both" | "monthly";

export interface Tier {
  /** The exact label sent with a booking request. */
  value: string;
  name: string;
  price: string;
  /** Unit after the price, such as "/ month". */
  small: string;
  bullets: string[];
  pop: boolean;
  /** Saving against booking separately, such as "$200". */
  save: string;
}
export interface PriceGroup {
  medium: Medium;
  kind: string;
  desc: string;
  tiers: Tier[];
}
export interface Need {
  id: NeedId;
  label: string;
  /** How the booking flow names it, such as "A wedding". */
  plan: string;
  groups: PriceGroup[];
}

export const catalog: Need[] = [
  {
    "id": "brands",
    "label": "Brands & social",
    "plan": "Brand or social content",
    "groups": [
      {
        "medium": "video",
        "kind": "Video",
        "desc": "Reels, TikToks, Shorts and brand films",
        "tiers": [
          {
            "value": "Video · Social Media Content – Starter",
            "name": "Starter",
            "price": "$350",
            "small": "",
            "bullets": [
              "3 short-form clips for Reels/TikTok (under 60 sec)",
              "1 location · 2-hour shoot",
              "Delivered within 5 business days"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Video · Social Media Content – Growth",
            "name": "Growth",
            "price": "$650",
            "small": "",
            "bullets": [
              "6 short-form clips for Reels/TikTok",
              "2 locations · up to 4 hours",
              "Caption + audio suggestions · within 5 business days"
            ],
            "pop": true,
            "save": ""
          },
          {
            "value": "Video · Brand Film – Brand Story",
            "name": "Brand Story",
            "price": "$1,400",
            "small": "",
            "bullets": [
              "60–90 sec brand film + 3 short cut-downs",
              "Half-day shoot · up to 2 locations",
              "Interview or voiceover · delivered in 2 weeks"
            ],
            "pop": false,
            "save": ""
          }
        ]
      },
      {
        "medium": "photo",
        "kind": "Photo",
        "desc": "For websites, ads and socials",
        "tiers": [
          {
            "value": "Photo · Brand & Product – Essentials",
            "name": "Essentials",
            "price": "$500",
            "small": "",
            "bullets": [
              "Up to 2 hours · 1 location",
              "12 edited images · delivered within 1 week",
              "Products, space or team"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Photo · Brand & Product – Signature",
            "name": "Signature",
            "price": "$850",
            "small": "",
            "bullets": [
              "Up to 4 hours · people, space + products",
              "20 edited images · delivered within 1 week",
              "Shot list planned with you"
            ],
            "pop": true,
            "save": ""
          }
        ]
      },
      {
        "medium": "both",
        "kind": "Video + photo bundle",
        "desc": "Growth video and Signature photos, $200 less than apart",
        "tiers": [
          {
            "value": "Film + Stills Bundles – Brand Bundle",
            "name": "Brand Bundle",
            "price": "$1,300",
            "small": "",
            "bullets": [
              "Signature photo session",
              "+ 6 short-form clips (Growth)"
            ],
            "pop": false,
            "save": "$200"
          }
        ]
      },
      {
        "medium": "monthly",
        "kind": "Monthly retainers",
        "desc": "8 clips from 2 shoots a month, billed monthly",
        "tiers": [
          {
            "value": "Monthly Retainers – Content Creator",
            "name": "Content Creator",
            "price": "$1,000",
            "small": "/ month",
            "bullets": [
              "8 short-form clips per month",
              "2 shoots/month · 1 location each",
              "Delivered within 5 business days"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Monthly Retainers – Brand Partner",
            "name": "Brand Partner",
            "price": "$1,800",
            "small": "/ month",
            "bullets": [
              "16 short-form clips per month",
              "4 shoots/month · multiple locations",
              "Monthly strategy call included"
            ],
            "pop": true,
            "save": ""
          }
        ]
      }
    ]
  },
  {
    "id": "events",
    "label": "Events & corporate",
    "plan": "An event",
    "groups": [
      {
        "medium": "video",
        "kind": "Video",
        "desc": "Launches, parties, conferences",
        "tiers": [
          {
            "value": "Video · Events & Corporate – Half Day",
            "name": "Half Day",
            "price": "$750",
            "small": "",
            "bullets": [
              "Up to 4 hours of coverage",
              "3–4 min highlight reel",
              "Digital delivery within 2 weeks"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Video · Events & Corporate – Full Day",
            "name": "Full Day",
            "price": "$1,400",
            "small": "",
            "bullets": [
              "Up to 8 hours of coverage",
              "5–7 min recap film",
              "2-week priority delivery"
            ],
            "pop": true,
            "save": ""
          }
        ]
      },
      {
        "medium": "photo",
        "kind": "Photo",
        "desc": "Parties, launches, corporate",
        "tiers": [
          {
            "value": "Photo · Events – 2-Hour Coverage",
            "name": "2-Hour Coverage",
            "price": "$350",
            "small": "",
            "bullets": [
              "Up to 2 hours of coverage",
              "75+ edited images",
              "Online gallery within 1 week"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Photo · Events – Half Day",
            "name": "Half Day",
            "price": "$650",
            "small": "",
            "bullets": [
              "Up to 4 hours of coverage",
              "150+ edited images",
              "10 sneak peeks within 48 hours"
            ],
            "pop": true,
            "save": ""
          }
        ]
      },
      {
        "medium": "both",
        "kind": "Video + photo bundle",
        "desc": "Half a day of each, $200 less than apart",
        "tiers": [
          {
            "value": "Film + Stills Bundles – Event Bundle",
            "name": "Event Bundle",
            "price": "$1,200",
            "small": "",
            "bullets": [
              "Half day video + half day photos",
              "3–4 min highlight reel + 150+ images"
            ],
            "pop": false,
            "save": "$200"
          }
        ]
      }
    ]
  },
  {
    "id": "realestate",
    "label": "Real estate",
    "plan": "A property listing",
    "groups": [
      {
        "medium": "video",
        "kind": "Video",
        "desc": "Listing walkthroughs",
        "tiers": [
          {
            "value": "Video · Real Estate – Standard",
            "name": "Standard",
            "price": "$300",
            "small": "",
            "bullets": [
              "Interior walkthrough (up to 3,000 sq ft)",
              "Same-week digital delivery"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Video · Real Estate – Premium",
            "name": "Premium",
            "price": "$500",
            "small": "",
            "bullets": [
              "Interior + exterior footage",
              "Up to 5,000 sq ft · 48-hour turnaround"
            ],
            "pop": false,
            "save": ""
          }
        ]
      },
      {
        "medium": "photo",
        "kind": "Photo",
        "desc": "Listing photos",
        "tiers": [
          {
            "value": "Photo · Real Estate – Standard",
            "name": "Standard",
            "price": "$199",
            "small": "",
            "bullets": [
              "Up to 2,000 sq ft",
              "25 edited photos",
              "48-hour delivery"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Photo · Real Estate – Premium",
            "name": "Premium",
            "price": "$279",
            "small": "",
            "bullets": [
              "Up to 3,500 sq ft",
              "40 edited photos",
              "48-hour delivery"
            ],
            "pop": false,
            "save": ""
          }
        ]
      },
      {
        "medium": "monthly",
        "kind": "Monthly retainer",
        "desc": "For agents with regular listings, billed monthly",
        "tiers": [
          {
            "value": "Monthly Retainers – Real Estate Agent",
            "name": "Real Estate Agent",
            "price": "$900",
            "small": "/ month",
            "bullets": [
              "4 property videos per month",
              "Interior + exterior per listing",
              "Priority 48-hour turnaround"
            ],
            "pop": false,
            "save": ""
          }
        ]
      }
    ]
  },
  {
    "id": "weddings",
    "label": "Weddings & couples",
    "plan": "A wedding",
    "groups": [
      {
        "medium": "video",
        "kind": "Video",
        "desc": "Your day, filmed as a story",
        "tiers": [
          {
            "value": "Video · Weddings – Standard",
            "name": "Standard",
            "price": "$1,400",
            "small": "",
            "bullets": [
              "Up to 8 hours of coverage",
              "4–6 min highlight film",
              "Ceremony edit · delivered within 8 weeks"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Video · Weddings – Premium",
            "name": "Premium",
            "price": "$2,200",
            "small": "",
            "bullets": [
              "Full day coverage",
              "Wedding film + ceremony + speeches",
              "2-week priority delivery"
            ],
            "pop": true,
            "save": ""
          }
        ]
      },
      {
        "medium": "photo",
        "kind": "Photo",
        "desc": "Engagements, elopements, weddings",
        "tiers": [
          {
            "value": "Photo · Weddings & Couples – Engagement",
            "name": "Engagement",
            "price": "$375",
            "small": "",
            "bullets": [
              "2-hour session · 2 locations",
              "40 edited images",
              "Online gallery within 2 weeks"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Photo · Weddings & Couples – Wedding Day",
            "name": "Wedding Day",
            "price": "$1,600",
            "small": "",
            "bullets": [
              "Up to 6 hours of coverage",
              "300+ edited images",
              "Online gallery within 4 weeks"
            ],
            "pop": true,
            "save": ""
          }
        ]
      },
      {
        "medium": "both",
        "kind": "Video + photo bundle",
        "desc": "A wedding film and Wedding Day photos, $400 less than apart",
        "tiers": [
          {
            "value": "Film + Stills Bundles – Wedding Bundle",
            "name": "Wedding Bundle",
            "price": "$2,600",
            "small": "",
            "bullets": [
              "Standard wedding film + Wedding Day photos",
              "Highlight film + 300+ images"
            ],
            "pop": false,
            "save": "$400"
          }
        ]
      }
    ]
  },
  {
    "id": "portraits",
    "label": "Portraits & headshots",
    "plan": "Portraits or headshots",
    "groups": [
      {
        "medium": "photo",
        "kind": "Photo",
        "desc": "Professionals, creators and teams",
        "tiers": [
          {
            "value": "Photo · Portraits & Headshots – Headshot",
            "name": "Headshot",
            "price": "$175",
            "small": "",
            "bullets": [
              "30-minute session · 1 look",
              "5 edited high-res images",
              "Delivered within 5 days"
            ],
            "pop": false,
            "save": ""
          },
          {
            "value": "Photo · Portraits & Headshots – Portrait Session",
            "name": "Portrait Session",
            "price": "$325",
            "small": "",
            "bullets": [
              "1-hour session · up to 3 looks",
              "15 edited high-res images",
              "Up to 2 locations"
            ],
            "pop": true,
            "save": ""
          },
          {
            "value": "Photo · Portraits & Headshots – Team headshots",
            "name": "Team headshots",
            "price": "$95",
            "small": "/ person",
            "bullets": [
              "Minimum 5 people",
              "Add it to any photo package"
            ],
            "pop": false,
            "save": ""
          }
        ]
      }
    ]
  }
];

export const servicePageFor: Record<NeedId, { slug: string; label: string }> = {
  "brands": {
    "slug": "brand-content",
    "label": "More on brand content"
  },
  "events": {
    "slug": "events",
    "label": "More on event coverage"
  },
  "weddings": {
    "slug": "weddings",
    "label": "More on wedding films and photos"
  },
  "realestate": {
    "slug": "real-estate",
    "label": "More on real estate shoots"
  },
  "portraits": {
    "slug": "headshots",
    "label": "More on headshots and portraits"
  }
};

export interface AddOnGroup { title: string; items: { name: string; price: string }[] }
export const addOns: AddOnGroup[] = [
  { title: "Video", items: [
    { name: "Extra hour", price: "+$150" },
    { name: "Rush delivery (48hr)", price: "+$150" },
    { name: "Raw footage", price: "+$200" },
    { name: "Additional shooter", price: "+$300/day" },
  ] },
  { title: "Photo", items: [
    { name: "Extra edited image", price: "+$30 each" },
    { name: "Team headshots (min. 5)", price: "$95/person" },
    { name: "Extra hour", price: "+$125" },
    { name: "Rush delivery (48hr)", price: "+$100" },
  ] },
  { title: "Both", items: [
    { name: "Prints & albums", price: "Custom quote" },
    { name: "Travel (outside the GTA)", price: "Custom quote" },
  ] },
];

export const priceNote = "Every package includes one round of revisions, requested within 14 days of delivery. Prices are in Canadian dollars. These are our introductory rates for 2026 and they may change. Travel outside the GTA is quoted separately.";

export function needById(id: NeedId): Need {
  const n = catalog.find((c) => c.id === id);
  if (!n) throw new Error(`Unknown need: ${id}`);
  return n;
}

/** Share of the package price taken as the deposit. Monthly packages use the first month. */
export const depositRate = 0.5;

/** The deposit for a package in dollars, or null for a per-person price, which needs a head count first. */
export function depositFor(tier: Tier): number | null {
  if (tier.small.includes("person")) return null;
  return Math.round(amount(tier.price) * depositRate * 100) / 100;
}

function amount(price: string): number {
  return Number(price.replace(/[^0-9.]/g, ""));
}

/** Lowest one-off price for a need, optionally for one medium. Monthly retainers are left out. */
export function fromPrice(id: NeedId, medium?: Medium): string {
  const tiers = needById(id).groups
    .filter((g) => (medium ? g.medium === medium : g.medium !== "monthly"))
    .flatMap((g) => g.tiers)
    .filter((t) => !t.small);
  // Monthly prices all carry "/ month", so a medium with none left keeps its own tiers.
  const own = needById(id).groups.filter((g) => !medium || g.medium === medium).flatMap((g) => g.tiers);
  const all = tiers.length ? tiers : own;
  return all.reduce((low, t) => (amount(t.price) < amount(low.price) ? t : low)).price;
}
