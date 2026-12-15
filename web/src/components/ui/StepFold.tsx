import { Sketch } from "@/components/art/Sketch";
import type { SketchName } from "@/components/art/sketches";
import { ChevronIcon } from "@/components/ui/icons";
import styles from "./StepFold.module.css";

export interface Step {
  title: string;
  text: string;
  /** A storyboard frame shown with the step's detail. */
  art?: SketchName;
}

/**
 * The steps on a phone. Folded, each is one line with the detail a tap away and one open at a time,
 * using native details so it works with JavaScript off. With `open`, every step is a short numbered line.
 */
export function StepFold({ steps, className, open = false }: { steps: Step[]; className?: string; open?: boolean }) {
  if (open) {
    return (
      <ol className={[styles.fold, styles.list, className].filter(Boolean).join(" ")}>
        {steps.map((step, i) => (
          <li key={step.title} className={styles.row}>
            <span className={styles.n} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className={styles.t}>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ol className={[styles.fold, className].filter(Boolean).join(" ")}>
      {steps.map((step, i) => (
        <li key={step.title}>
          <details className={styles.item} name="steps" open={i === 0}>
            <summary>
              <span className={styles.n} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.t}>{step.title}</span>
              <ChevronIcon />
            </summary>
            <div className={step.art ? `${styles.body} ${styles.withArt}` : styles.body}>
              {step.art ? (
                <div className={styles.board}>
                  <Sketch name={step.art} />
                </div>
              ) : null}
              <p>{step.text}</p>
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}
