import { Sketch } from "@/components/art/Sketch";
import type { SketchName } from "@/components/art/sketches";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./Process.module.css";
import { Kit, kitHost } from "@/components/art/Kit";

const steps: { art: SketchName; title: string; text: string }[] = [
  { art: "plan", title: "Tell us the plan", text: "Pick a package or ask for a quote. It takes about two minutes." },
  { art: "reply", title: "We reply within a day", text: "You’ll hear back with our availability, a few questions and a quote." },
  { art: "date", title: "Lock in your date", text: "A simple agreement and a 50% deposit hold it for you." },
  { art: "shoot", title: "We shoot, cut and grade", text: "Then the files are yours. Every package lists its delivery time." },
];

/** Four steps, each with a storyboard frame that sketches itself in as it arrives. */
export function Process() {
  return (
    <section id="process" className="section">
      <div className={`wrap ${kitHost}`}>
        <Kit name="support" label="Support & movement" />
        <Reveal className="section-head">
          <span className="kicker">How it works</span>
          <h2 className="h2">
            From hello <em>to the final cut.</em>
          </h2>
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
      </div>
    </section>
  );
}
