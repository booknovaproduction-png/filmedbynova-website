import Link from "next/link";
import { BookLink } from "@/components/booking/BookingProvider";
import { InstagramIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/data/site";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.bar}`}>
        <Logo />
        <nav className={styles.nav} aria-label="Main">
          <Link className={styles.wide} href="/#work">
            Work
          </Link>
          <Link href="/pricing">Pricing</Link>
          <a className={`${styles.wide} ${styles.icon}`} href={site.instagram} aria-label="Filmed by Nova on Instagram" target="_blank" rel="noopener">
            <InstagramIcon />
          </a>
          <BookLink className="btn btn-primary btn-sm" data-track="book_header">
            Book a shoot
          </BookLink>
        </nav>
      </div>
    </header>
  );
}
