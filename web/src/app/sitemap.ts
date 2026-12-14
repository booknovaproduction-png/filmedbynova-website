import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export const dynamic = "force-static";

// The pages search engines should know about, at the addresses the export publishes.
// The deposit page is left out on purpose. Clients reach it from the link on their quote.
const pages = ["", "pricing.html", "book.html", "weddings.html", "events.html", "brand-content.html", "real-estate.html", "headshots.html", "card.html"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({ url: `${site.url}/${page}` }));
}
