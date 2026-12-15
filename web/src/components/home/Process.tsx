import { Sketch } from "@/components/art/Sketch";
import type { SketchName } from "@/components/art/sketches";
import { Reveal } from "@/components/ui/Reveal";
import { StepFold, type Step } from "@/components/ui/StepFold";
import { serviceSteps } from "@/data/services";
import styles from "./Process.module.css";
import { Kit, kitHost } from "@/components/art/Kit";
import { Kicker } from "@/components/ui/Kicker";
import { Words } from "@/components/ui/Words";

// The same four steps every service page shows, each with its storyboard frame.
const art: SketchName[] = ["plan", "reply", "date", "shoot"];
const steps: (Step & { art: SketchName })[] = serviceSteps.map((step, i) => ({ ...step, art: art[i] ?? "plan" }));

/** Four steps, each with a storyboard frame that sketches itself in as it arrives. Phones get one line a step. */
export function Process() {
  return (
    <section id="process" className="section">
      <div className={`wrap ${kitHost}`}>
        <Kit name="support" label="Support & movement" place="steps" side="right" />
        <Reveal className="section-head">
          <Kicker>How it works</Kicker>
          <Words as="h2" className="h2">
            How a shoot <em>comes together.</em>
          </Words>
        </Reveal>

        <ol className={styles.steps}>
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} className={styles.step} delay={i * 110}>
              <div className={styles.board}>
                <Sketch name={s.art} className={styles.art} />
              </div>
              <div className={styles.text}>
                <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className="h3">{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <Reveal>
          <StepFold steps={steps} className={styles.fold} open />
        </Reveal>
      </div>
    </section>
  );
}
