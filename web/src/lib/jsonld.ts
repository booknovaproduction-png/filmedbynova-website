// Structured data (schema.org JSON-LD) for search engines. Render each object with <JsonLd data={...} />.
// The shapes match what the old static pages carried, key for key.
import type { Post } from "@/data/posts";
import type { PriceGroup } from "@/data/pricing";

const SITE = "https://filmedbynova.ca";
const BUSINESS_ID = `${SITE}/#business`;

/** A question and its answer, as data/faq.ts and the service pages hold them. */
export interface FaqItem {
  q: string;
  a: string;
}

/** The studio itself. Goes on the homepage. */
export const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": "https://filmedbynova.ca/#business",
  name: "Filmed by Nova",
  url: "https://filmedbynova.ca/",
  image: "https://filmedbynova.ca/thumb.jpg",
  slogan: "Find the light. Tell the story.",
  description: "Filmed by Nova is a small video and photo studio in Mississauga. We make films and photographs for brands, events and weddings across the GTA.",
  email: "hello@filmedbynova.ca",
  priceRange: "$199 - $2,600",
  currenciesAccepted: "CAD",
  address: { "@type": "PostalAddress", addressLocality: "Mississauga", addressRegion: "ON", addressCountry: "CA" },
  areaServed: [
    { "@type": "City", name: "Mississauga" },
    { "@type": "AdministrativeArea", name: "Greater Toronto Area" },
  ],
  founder: { "@type": "Person", name: "Joniel Chisholm" },
  sameAs: ["https://www.instagram.com/filmedbynova/"],
  knowsAbout: ["Video production", "Event videography", "Wedding videography", "Brand photography", "Headshots", "Real estate photography", "Social media content"],
} as const;

/** An FAQPage object. Pass the same questions the page shows. */
export function faqJsonLd(items: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** One package on a service page, as search engines read it. */
export interface ServiceOffer {
  /** Medium and package name, such as "Video · Standard". */
  name: string;
  /** Whole dollars as digits only, such as "1400". */
  price: string;
  /** The package bullets joined into sentences. */
  description: string;
  /** The booking address with the package filled in. */
  url: string;
}

const offerKind: Record<PriceGroup["medium"], string> = {
  video: "Video",
  photo: "Photo",
  both: "Video and photo",
  monthly: "Monthly",
};

// encodeURIComponent leaves ! ' ( ) * alone. The old generator encoded them, so we do too.
function encodeAll(text: string): string {
  return encodeURIComponent(text).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

/**
 * Builds the offers for a service page from its price groups in data/pricing.ts,
 * the way the old generator did. Every tier of every group becomes one offer, in page order.
 *
 * Usage: serviceOffers(catalog.find((need) => need.id === "weddings")?.groups ?? [])
 */
export function serviceOffers(groups: readonly PriceGroup[]): ServiceOffer[] {
  return groups.flatMap((group) =>
    group.tiers.map((tier) => ({
      name: `${offerKind[group.medium]} · ${tier.name}`,
      price: tier.price.replace(/[$,]/g, ""),
      description: tier.bullets.join(". ") + (tier.small.includes("month") ? ". Billed per month" : tier.small.includes("person") ? ". Priced per person" : ""),
      url: `${SITE}/book/?package=${encodeAll(tier.value)}`,
    })),
  );
}

export interface ServiceJsonLdInput {
  /** The page's folder name, such as "weddings" or "brand-content". */
  slug: string;
  /** The service name, such as "Wedding videography and photography". */
  service: string;
  /** The kinds of work the page covers, such as ["Wedding videography", "Wedding photography"]. */
  types: readonly string[];
  /** The page's meta description, word for word. */
  description: string;
  /** The breadcrumb label for this page, such as "Weddings". */
  crumb: string;
  /** The page's name in the menu, such as "Weddings". The offer catalogue is named "<nav> packages". */
  nav: string;
  /** Every package on the page. Build it with serviceOffers(). The low price, high price and count are worked out from it. */
  offers: readonly ServiceOffer[];
  /** The questions the page shows, in order. */
  faq: readonly FaqItem[];
}

/**
 * The three objects every service page carries: the Service with its prices, the breadcrumb trail and the FAQ.
 * Render them in order, one <JsonLd> each:
 *
 *   serviceJsonLd({ ... }).map((data, i) => <JsonLd key={i} data={data} />)
 */
export function serviceJsonLd(input: ServiceJsonLdInput): [service: object, breadcrumb: object, faq: object] {
  const url = `${SITE}/${input.slug}/`;
  const prices = input.offers.map((offer) => Number(offer.price));

  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: input.service,
    serviceType: input.types,
    description: input.description,
    url,
    provider: {
      "@type": "ProfessionalService",
      "@id": BUSINESS_ID,
      name: "Filmed by Nova",
      url: `${SITE}/`,
      image: `${SITE}/thumb.jpg`,
      email: "hello@filmedbynova.ca",
      address: { "@type": "PostalAddress", addressLocality: "Mississauga", addressRegion: "ON", addressCountry: "CA" },
    },
    areaServed: [
      { "@type": "City", name: "Mississauga" },
      { "@type": "AdministrativeArea", name: "Greater Toronto Area" },
    ],
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "CAD",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: input.offers.length,
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${input.nav} packages`,
      itemListElement: input.offers.map((offer) => ({
        "@type": "Offer",
        name: offer.name,
        price: offer.price,
        priceCurrency: "CAD",
        description: offer.description,
        url: offer.url,
      })),
    },
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Filmed by Nova", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: input.crumb, item: url },
    ],
  };

  return [service, breadcrumb, faqJsonLd(input.faq)];
}

/** A blog post and its breadcrumb trail. */
export function postJsonLd(post: Post): [article: object, breadcrumb: object] {
  const url = `${SITE}/blog/${post.slug}/`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#post`,
      headline: post.name,
      description: post.description,
      image: "sketch" in post.cover ? `${SITE}/thumb.jpg` : new URL(post.cover.large, SITE).href,
      datePublished: post.date,
      inLanguage: "en-CA",
      mainEntityOfPage: url,
      author: { "@type": "Person", name: "Joniel Chisholm", url: `${SITE}/` },
      publisher: { "@type": "ProfessionalService", "@id": BUSINESS_ID, name: "Filmed by Nova", url: `${SITE}/` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Filmed by Nova", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog/` },
        { "@type": "ListItem", position: 3, name: post.name, item: url },
      ],
    },
  ];
}
