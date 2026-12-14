import Link from "next/link";
import { BookLink } from "@/components/booking/BookingProvider";
import { InstagramIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { FootCue } from "./SocialCue";
import { serviceLinks, site } from "@/data/site";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo label="Filmed by Nova, back to home" />
          <p>{site.tagline}</p>
          <FootCue />
        </div>
        <nav className={styles.col} aria-label="Site">
          <h2>Studio</h2>
          <Link href="/#work">Work</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/#faq">FAQ</Link>
          <BookLink>Book a shoot</BookLink>
        </nav>
        <nav className={styles.col} aria-label="Services">
          <h2>Services</h2>
          {serviceLinks.map((s) => (
            <Link key={s.href} href={s.href}>
              {s.label}
            </Link>
          ))}
        </nav>
        <div className={styles.col}>
          <h2>Contact</h2>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.instagram} target="_blank" rel="noopener">
            <InstagramIcon className={styles.ig} />
            Instagram
          </a>
          <Link href="/card">Contact card</Link>
        </div>
      </div>
      <div className={`wrap ${styles.base}`}>
        <span>
          © 2026 {site.name} · {site.place}
        </span>
        <span>
          Powered by <a href="https://milajlabs.ca">Milajlabs</a>
        </span>
      </div>
    </footer>
  );
}
