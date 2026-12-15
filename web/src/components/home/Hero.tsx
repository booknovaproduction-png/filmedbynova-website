import Link from "next/link";
import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow } from "@/components/ui/icons";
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
        <p className={styles.tag}>Mississauga and the GTA · Photo and video</p>
        <h1 className="h1">
          Films and photographs for brands, events <em>and weddings.</em>
        </h1>
        <div className={styles.actions}>
          <BookLink className="btn btn-primary" data-track="book_hero">
            Book a shoot <Arrow />
          </BookLink>
          <Link className="tlink" href="#work" data-track="hero_work">
            See our work
          </Link>
        </div>
        <p className={styles.note}>Every price is listed. We reply within a day.</p>
      </div>
    </section>
  );
}
