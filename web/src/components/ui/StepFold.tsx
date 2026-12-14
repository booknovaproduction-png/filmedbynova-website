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
 * The steps on a phone: one line each, with the detail a tap away. Only one is open at a time.
 * Native details, so it works with JavaScript off.
 */
export function StepFold({ steps, className }: { steps: Step[]; className?: string }) {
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
