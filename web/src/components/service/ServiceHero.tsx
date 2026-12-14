import Link from "next/link";
import { Kit, kitHost } from "@/components/art/Kit";
import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow } from "@/components/ui/icons";
import type { ServicePage } from "@/data/services";
import { site } from "@/data/site";
import { RichText } from "./RichText";
import styles from "./ServiceHero.module.css";

/** The top of a service page: where you are, what we shoot, what it costs and the way to book. */
export function ServiceHero({ page }: { page: ServicePage }) {
  return (
    <section className={styles.hero}>
      <div className="wrap">
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/">{site.name}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{page.crumb}</span>
        </nav>
        <h1 className={`h1 ${styles.title}`}>
          <RichText value={page.h1} />
        </h1>
        <div className={kitHost}>
          <Kit name="camera" label="Camera & lenses" place="top" />
          <p className={`lede ${styles.lede}`}>{page.lede}</p>
          <div className={styles.actions}>
            <BookLink
              className="btn btn-primary"
              intent={{ need: page.need }}
              data-track="cta_book"
              data-label={`hero ${page.slug}`}
            >
              Book a shoot <Arrow />
            </BookLink>
            <a className="tlink" href="#prices">
              See the prices <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <dl className={styles.facts}>
          {page.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
