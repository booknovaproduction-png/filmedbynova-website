import type { Metadata } from "next";
import { CookieChoice } from "@/components/site/Analytics";
import { site } from "@/data/site";
import styles from "./privacy.module.css";

const title = "Privacy · Filmed by Nova";
const description = "What Filmed by Nova collects on this website, who handles it, and how to change your mind.";
const url = `${site.url}/privacy/`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: site.name, locale: "en_CA", url, title, description, images: [{ url: "/thumb.jpg", width: 1200, height: 630 }] },
};

export default function PrivacyPage() {
  return (
    <div className={`wrap ${styles.page}`}>
      <h1 className="h1">Privacy</h1>
      <p className="lede">What this site collects, who handles it, and how to change your mind.</p>

      <section>
        <h2 className="h3">When you write to us</h2>
        <p>
          The booking and enquiry forms send us what you type, such as your name, email and project details, along with the page
          you first opened and the site or link that brought you here. We use it to reply, quote and plan your shoot. Web3Forms
          delivers the form to our Gmail inbox.
        </p>
      </section>

      <section>
        <h2 className="h3">When you pay</h2>
        <p>Card payments happen on Stripe’s own page. We see that you paid, but never your full card number.</p>
      </section>

      <section id="cookies">
        <h2 className="h3">Analytics and cookies</h2>
        <p>
          If you allow it, Google Analytics uses cookies to tell us which pages people visit, how they found us, and whether they
          start or send a booking. We don’t send Google your name, your email or what you type in a form, and we don’t use it for
          ads. Google may process this data outside Canada. If you say no, Google Analytics never loads.
        </p>
        <p>Cloudflare, which delivers this site, also counts visits for us without cookies.</p>
        <CookieChoice />
      </section>

      <section>
        <h2 className="h3">Your information</h2>
        <p>
          {site.founder} is responsible for privacy at {site.name}. To see, correct or delete what we hold about you, email{" "}
          <a className="tlink" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          .
        </p>
      </section>

      <p className="note">Last updated December 26, 2026.</p>
    </div>
  );
}
