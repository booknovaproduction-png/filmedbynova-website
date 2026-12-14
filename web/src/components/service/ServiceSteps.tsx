import { Kit, kitHost } from "@/components/art/Kit";
import { Reveal } from "@/components/ui/Reveal";
import { StepFold } from "@/components/ui/StepFold";
import { serviceSteps } from "@/data/services";
import styles from "./ServiceSteps.module.css";

/** How a booking goes, from the first message to the finished files. */
export function ServiceSteps() {
  return (
    <section className="section" id="process">
      <div className={`wrap ${kitHost}`}>
        <Kit name="support" label="Support & movement" side="left" />
        <Reveal className="section-head">
          <span className="kicker">How it works</span>
          <h2 className="h2">
            From hello <em>to the final cut.</em>
          </h2>
        </Reveal>
        <ol className={styles.steps}>
          {serviceSteps.map((step, i) => (
            <li key={step.title}>
              <span className={styles.n} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="h3">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <StepFold steps={serviceSteps} className={styles.fold} />
      </div>
    </section>
  );
}
