import type { Metadata } from "next";
import { BookLink } from "@/components/booking/BookingProvider";
import { DepositForm } from "@/components/deposit/DepositForm";
import styles from "@/components/deposit/DepositPage.module.css";
import { site } from "@/data/site";

const PAGE_URL = `${site.url}/deposit.html`;
const TITLE = "Pay your deposit · Filmed by Nova";
const DESCRIPTION = "Pay the deposit that holds your date with Filmed by Nova.";

// Clients reach this page from the link on their quote, so search engines are asked to leave it out.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_CA",
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/thumb.jpg", width: 1200, height: 630 }],
  },
};

const steps = [
  { title: "Pay the deposit", text: "Card payment on Stripe’s secure page." },
  { title: "Keep your receipt", text: "Stripe sends it to your email." },
  { title: "We confirm your date", text: "You’ll hear from us by email." },
];

export default function DepositPage() {
  return (
    <div className={`wrap ${styles.grid}`}>
      <section className={styles.head}>
        <span className="kicker">Deposit</span>
        <h1 className="h1">
          Hold <em>your date.</em>
        </h1>
        <p className="lede">A 50% deposit holds your date. Choose the package on your quote and pay by card.</p>
      </section>

      <section className={styles.form} aria-label="Pay your deposit">
        <DepositForm />
      </section>

      <section className={styles.aside} aria-label="What happens next">
        <ol className={styles.steps}>
          {steps.map((step, i) => (
            <li key={step.title}>
              <b aria-hidden="true">{i + 1}</b>
              <div>
                <strong>{step.title}</strong>
                {step.text}
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.alt}>
          No quote yet?{" "}
          <BookLink className="tlink" data-track="book_deposit">
            Send a booking request
          </BookLink>
        </p>
        <p className={styles.alt}>
          <a className="tlink quiet" href={`mailto:${site.email}`}>
            Question first?
          </a>
        </p>
      </section>
    </div>
  );
}
