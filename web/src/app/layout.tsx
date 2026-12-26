import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { BookingProvider } from "@/components/booking/BookingProvider";
import { Analytics } from "@/components/site/Analytics";
import { TrackClicks } from "@/components/site/TrackClicks";
import { WordFade } from "@/components/site/WordFade";
import { site } from "@/data/site";
import "./globals.css";

const inter = localFont({ src: "../fonts/inter-var-latin.woff2", weight: "100 900", style: "normal", display: "swap", variable: "--font-inter", preload: false });
const serif = localFont({ src: "../fonts/instrument-serif-italic-latin.woff2", weight: "400", style: "italic", display: "swap", variable: "--font-serif" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Filmed by Nova | Video and Photo Production in Mississauga and the GTA",
  description: "Films and photographs for brands, events and weddings in Mississauga and the GTA. Every price is listed, from $175. We reply within a day.",
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Filmed by Nova · Films, Stills, Stories",
    description: "A small studio in Mississauga making films and photographs for brands, events and weddings. Find the light. Tell the story.",
    images: [{ url: "/thumb.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0A0A0A",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-CA" className={`${inter.variable} ${serif.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Marks the page as scripted before first paint, so reveal-on-scroll content is never hidden without JavaScript. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <BookingProvider>{children}</BookingProvider>
        <TrackClicks />
        <WordFade />
        <Analytics />
      </body>
    </html>
  );
}
