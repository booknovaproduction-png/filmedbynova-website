import Link from "next/link";
import styles from "./Logo.module.css";

/** The Nova star: a four-point star inside a lens ring. */
export function Star({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="35.16 39.48 42 42" aria-hidden="true">
      <path
        fill="currentColor"
        d="M56.16 39.48C53.36 57.68 53.36 57.68 35.16 60.48C53.36 63.28 53.36 63.28 56.16 81.48C58.96 63.28 58.96 63.28 77.16 60.48C58.96 57.68 58.96 57.68 56.16 39.48Z"
      />
    </svg>
  );
}

export function Logo({ label = "Filmed by Nova, home" }: { label?: string }) {
  return (
    <Link className={styles.brand} href="/" aria-label={label}>
      <svg className={styles.mark} viewBox="25.5 30 61.3 61" aria-hidden="true">
        <circle cx="56.16" cy="60.48" r="29" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path
          fill="currentColor"
          d="M56.16 39.48C53.36 57.68 53.36 57.68 35.16 60.48C53.36 63.28 53.36 63.28 56.16 81.48C58.96 63.28 58.96 63.28 77.16 60.48C58.96 57.68 58.96 57.68 56.16 39.48Z"
        />
      </svg>
      <span className={styles.word} aria-hidden="true">
        <em>FILMED BY</em>
        <b>NOVA</b>
      </span>
    </Link>
  );
}
