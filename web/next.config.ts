import type { NextConfig } from "next";

// The site is exported as plain static files (web/out) so it can be served by
// GitHub Pages and by Vercel without a server. Each page is written as a folder
// (weddings/index.html), which every static host serves the same way.
// scripts/legacy-redirects.mjs then forwards the old .html addresses.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
