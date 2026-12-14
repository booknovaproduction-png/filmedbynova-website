import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/data/site";
import styles from "./SocialCue.module.css";

function InstagramButton({ label, small }: { label: string; small?: boolean }) {
  return (
    <a
      className={[styles.soc, small && styles.sm].filter(Boolean).join(" ")}
      href={site.instagram}
      target="_blank"
      rel="noopener"
      aria-label="Filmed by Nova on Instagram"
      data-track="instagram"
      data-label={label}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r=".7" />
      </svg>
    </a>
  );
}

/** "The rest is on Instagram", a hand-drawn arrow, and the button it points to. The arrow draws itself in once. */
export function SocialCue() {
  return (
    <Reveal className={styles.cue}>
      <span className={styles.note}>The rest is on Instagram</span>
      <svg className={styles.squiggle} viewBox="0 0 200 76" aria-hidden="true">
        <path pathLength="1" d="M4 36 C 20 14, 38 54, 56 36 S 86 12, 100 32 C 110 48, 88 58, 84 44 C 80 26, 112 20, 136 29 C 156 36, 172 38, 193 38" />
        <path className={styles.head} pathLength="1" d="M179 27 L194 38 L179 49" />
      </svg>
      <InstagramButton label="contact" />
    </Reveal>
  );
}

/** The footer's version: the button first, then an arrow that curls back to it from "Follow the light". */
export function FootCue() {
  return (
    <Reveal className={styles.foot}>
      <InstagramButton label="footer" small />
      <svg className={styles.squiggle} viewBox="0 0 110 44" aria-hidden="true">
        <path pathLength="1" d="M106 30 C 92 40, 80 12, 66 24 C 56 33, 70 42, 74 32 C 78 20, 50 16, 36 20 C 26 23, 18 22, 7 22" />
        <path className={styles.head} pathLength="1" d="M18 13 L6 22 L18 31" />
      </svg>
      <span className={styles.note} aria-hidden="true">
        Follow the light
      </span>
    </Reveal>
  );
}
