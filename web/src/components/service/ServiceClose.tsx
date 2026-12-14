import Link from "next/link";
import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow } from "@/components/ui/icons";
import { serviceFromPrice, servicePages, type ServicePage } from "@/data/services";
import { site } from "@/data/site";
import { RichText } from "./RichText";
import styles from "./ServiceClose.module.css";

/** The last word on a service page: the way to book, and the other things we shoot. */
export function ServiceClose({ page }: { page: ServicePage }) {
  const others = servicePages.filter((p) => p.slug !== page.slug);

  return (
    <section className="section">
      <div className="wrap">
        <h2 className="h1">
          <RichText value={page.closing} />
        </h2>
        <div className={styles.actions}>
          <BookLink className="btn btn-primary" intent={{ need: page.need }} data-track="cta_book" data-label={`end ${page.slug}`}>
            Book a shoot <Arrow />
          </BookLink>
          <a className="tlink" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>

        <nav className={styles.more} aria-labelledby="also-shoot">
          <h3 id="also-shoot" className="kicker">
            We also shoot
          </h3>
          <ul>
            {others.map((other) => (
              <li key={other.slug}>
                <Link href={`/${other.slug}`}>
                  <b>{other.nav}</b> <span>from {serviceFromPrice(other)}</span>
                  <Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
