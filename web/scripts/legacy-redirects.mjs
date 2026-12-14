// Keeps the old ".html" addresses alive after a build.
// The site now publishes each page as a folder (/book/), which every static host serves the same way.
// Links, QR codes and form replies that still point at book.html or card.html land on a tiny page
// that sends the visitor on to the new address, keeping anything after "?" or "#".
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "out");
const pages = ["book", "card", "deposit", "pricing", "weddings", "events", "brand-content", "real-estate", "headshots"];

let written = 0;
for (const page of pages) {
  if (!existsSync(join(out, page, "index.html"))) {
    console.error(`legacy-redirects: out/${page}/index.html is missing, so ${page}.html was not written`);
    process.exitCode = 1;
    continue;
  }
  const to = `/${page}/`;
  writeFileSync(
    join(out, `${page}.html`),
    `<!doctype html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<title>Filmed by Nova</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="https://filmedbynova.ca${to}">
<script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${to}">
</head>
<body style="margin:0;background:#0A0A0A;color:#F4F2EC;font:17px/1.6 -apple-system,system-ui,sans-serif">
<p style="padding:24px">This page has moved. <a style="color:#C9A84C" href="${to}">Continue to Filmed by Nova</a>.</p>
</body>
</html>
`,
  );
  written += 1;
}
console.log(`legacy-redirects: ${written} old addresses forwarded`);
