import type { MetadataRoute } from "next";
import { posts } from "@/data/posts";
import { site } from "@/data/site";

export const dynamic = "force-static";

// The pages search engines should know about, at the addresses the export publishes.
// The deposit page is left out on purpose. Clients reach it from the link on their quote.
const pages = ["", "pricing/", "book/", "weddings/", "events/", "brand-content/", "real-estate/", "headshots/", "card/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((page) => ({ url: `${site.url}/${page}` })),
    { url: `${site.url}/blog/` },
    ...posts.map((post) => ({ url: `${site.url}/blog/${post.slug}/`, lastModified: post.date })),
  ];
}
