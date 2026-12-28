import Link from "next/link";
import { Kit, kitHost } from "@/components/art/Kit";
import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow } from "@/components/ui/icons";
import { postsForService } from "@/data/posts";
import { servicePages, type ServicePage } from "@/data/services";
import { site } from "@/data/site";
import { RichText } from "./RichText";
import styles from "./ServiceClose.module.css";
import { Words } from "@/components/ui/Words";

/** The last word on a service page: the way to book, and the other things we shoot. */
export function ServiceClose({ page }: { page: ServicePage }) {
  const others = servicePages.filter((p) => p.slug !== page.slug);
  const reads = postsForService(page.slug);

  return (
    <section className="section">
      <div className={`wrap ${kitHost}`}>
        <Kit name="light" label="Lighting & grip" place="margin" side="left" />
        <Words as="h2" className="h1">
          {RichText({ value: page.closing })}
        </Words>
        <div className={styles.actions}>
          <BookLink className="btn btn-primary" intent={{ need: page.need }} data-track="cta_book" data-label={`end ${page.slug}`}>
            Book a shoot <Arrow />
          </BookLink>
          <a className="tlink" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>

        {reads.length > 0 ? (
          <nav className={styles.more} aria-labelledby="read-first">
            <h3 id="read-first" className="kicker">
              Before you book
            </h3>
            <ul>
              {reads.map((post) => (
                <li key={post.slug}>
                  <Link className="tlink quiet" href={`/blog/${post.slug}`}>
                    {post.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <nav className={styles.more} aria-labelledby="also-shoot">
          <h3 id="also-shoot" className="kicker">
            We also shoot
          </h3>
          <ul>
            {others.map((other) => (
              <li key={other.slug}>
                <Link className="tlink quiet" href={`/${other.slug}`}>
                  {other.nav}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
