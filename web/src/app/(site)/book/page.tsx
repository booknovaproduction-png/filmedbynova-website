import type { Metadata } from "next";
import { BookingFlow } from "@/components/booking/BookingFlow";
import styles from "@/components/booking/BookPage.module.css";
import { InstagramIcon } from "@/components/ui/icons";
import { site } from "@/data/site";

const PAGE_URL = `${site.url}/book.html`;
const TITLE = "Book a shoot · Filmed by Nova";

export const metadata: Metadata = {
  title: TITLE,
  description: "Tell us about your shoot. Films and photographs in Mississauga and the GTA. We reply within a day.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_CA",
    url: PAGE_URL,
    title: TITLE,
    description: "Tell us about your project and we’ll get back to you within a day.",
    images: [{ url: "/thumb.jpg", width: 1200, height: 630 }],
  },
};

const next = [
  { title: "Tell us the plan", text: "It takes about two minutes." },
  { title: "We reply within a day", text: "Our availability, a few questions and a quote." },
  { title: "Lock in your date", text: "A simple agreement and a 50% deposit hold it." },
];

// A link that starts part-way through the steps (or a visitor coming back) is marked before first paint,
// so the first question does not flash up before the right step.
const markResume = "try{if(location.search||sessionStorage.getItem('nova_book'))document.documentElement.setAttribute('data-book-resume','')}catch(e){}";

// The full-page booking flow. It is the same flow the booking sheet shows, and where every Book link
// leads when the sheet cannot open. Old links (?package=, ?service=, ?sent=1) still work.
export default function BookPage() {
  return (
    <div className={`wrap ${styles.page}`}>
      <header className={styles.head}>
        <span className="kicker">Book a shoot</span>
        <h1 className="h1">
          Let’s plan <em>your shoot.</em>
        </h1>
        <p className="lede">We reply within a day with our availability and a quote.</p>
      </header>

      <section className={styles.flow} aria-label="Booking request">
        <script dangerouslySetInnerHTML={{ __html: markResume }} />
        <noscript>
          {/* Without JavaScript the steps cannot run, so a short plain form and the email address stand in. */}
          <style>{"[data-booking-flow]{display:none}"}</style>
          <form className={styles.plain} action={site.formEndpoint} method="POST">
            <input type="hidden" name="access_key" value={site.formKey} />
            <input type="hidden" name="subject" value="New booking request · Filmed by Nova" />
            <input type="hidden" name="from_name" value="Filmed by Nova website" />
            <p className="note">
              The step by step booking needs JavaScript. You can send your request with this short form, or email{" "}
              <a className="tlink" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
            <label className="field">
              <span>Name</span>
              <input name="Name" autoComplete="name" required />
            </label>
            <label className="field">
              <span>Email</span>
              <input type="email" name="email" autoComplete="email" inputMode="email" required />
            </label>
            <label className="field">
              <span>Tell us about the project</span>
              <textarea name="Project details" placeholder="What are you planning and what is it for? Style, references, must-have shots." required />
            </label>
            <button className="btn btn-primary" type="submit">
              Send booking request
            </button>
            <p className="note">Nothing to pay yet. We only use your details to reply to this request.</p>
          </form>
        </noscript>
        <BookingFlow variant="page" fromUrl />
      </section>

      <aside className={styles.aside} aria-label="What happens next">
        <ol className={styles.next}>
          {next.map((step, i) => (
            <li key={step.title}>
              <b aria-hidden="true">{i + 1}</b>
              <div>
                <strong>{step.title}</strong>
                {step.text}
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.reach}>
          <span>
            Prefer email?{" "}
            <a className="tlink" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </span>
          <a className={styles.soc} href={site.instagram} target="_blank" rel="noopener" aria-label="Message Filmed by Nova on Instagram">
            <InstagramIcon />
          </a>
        </p>
      </aside>
    </div>
  );
}
