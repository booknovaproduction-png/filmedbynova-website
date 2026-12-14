import Link from "next/link";
import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow } from "@/components/ui/icons";
import { site } from "@/data/site";
import { HeroFilm } from "./HeroFilm";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.media}>
        <picture>
          <source srcSet="/media/hero-poster.webp" type="image/webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/hero-poster.jpg"
            alt="A filmmaker sits on stadium bleachers at dusk, a frame from the short film The World Is Yours"
            width={1280}
            height={720}
            fetchPriority="high"
          />
        </picture>
        <HeroFilm />
        <div className={styles.shade} />
      </div>
      <div className={`wrap ${styles.inner}`}>
        <p className={styles.tag}>{site.tagline}</p>
        <h1 className="h1">
          Films and photographs for brands, events <em>and days worth keeping.</em>
        </h1>
        <div className={styles.actions}>
          <BookLink className="btn btn-primary" data-track="book_hero">
            Book a shoot <Arrow />
          </BookLink>
          <Link className="btn btn-ghost" href="/pricing">
            See pricing
          </Link>
        </div>
        <p className={styles.note}>Mississauga and the GTA. Packages from $175. We reply within a day.</p>
      </div>
    </section>
  );
}
