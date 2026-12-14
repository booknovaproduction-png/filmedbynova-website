import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/data/site";
import styles from "./not-found.module.css";

// Next.js adds the noindex robots tag to this page itself.
export const metadata: Metadata = {
  title: "Page not found · Filmed by Nova",
};

// Shown for any address that does not exist. It sits in the root layout only, so it brings its own logo and footer.
export default function NotFound() {
  return (
    <div className={styles.page}>
      <header className={`wrap ${styles.top}`}>
        <Logo />
      </header>
      <main className={`wrap ${styles.main}`}>
        <span className="kicker">404</span>
        <h1 className="h1">
          This page is <em>out of frame.</em>
        </h1>
        <p className="lede">The link is old or mistyped. The work and the prices are one click away.</p>
        <div className={styles.actions}>
          <Link className="btn btn-primary" href="/">
            Back to the homepage
          </Link>
          <Link className="btn btn-ghost" href="/pricing">
            See pricing
          </Link>
          <Link className="tlink quiet" href="/book">
            Book a shoot
          </Link>
        </div>
      </main>
      <footer className={`wrap ${styles.foot}`}>
        <span>© 2026 {site.name}</span>
        <span>
          Powered by{" "}
          <a href="https://milajlabs.ca" target="_blank" rel="noopener">
            Milajlabs
          </a>
        </span>
      </footer>
    </div>
  );
}
