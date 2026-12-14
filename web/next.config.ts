import type { NextConfig } from "next";

// The site is exported as plain static files (web/out) so it can be served by
// GitHub Pages and by Vercel without a server. Pages are written as weddings.html,
// book.html and so on, which keeps every address the old site used.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
