import { Sketch } from "@/components/art/Sketch";
import type { SketchName } from "@/components/art/sketches";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/data/site";
import styles from "./About.module.css";

const kit: { art: SketchName; label: string }[] = [
  { art: "camera", label: "Camera & lenses" },
  { art: "monitor", label: "Monitoring & focus" },
  { art: "light", label: "Lighting & grip" },
  { art: "audio", label: "Audio" },
  { art: "support", label: "Support & movement" },
];

export function About() {
  return (
    <section id="about" className="section">
      <div className="wrap">
        <Reveal className={styles.copy}>
          <span className="kicker">About</span>
          <h2 className="sr">About Filmed by Nova</h2>
          <p className={styles.statement}>
            We’re a small studio in Mississauga. We look for the light first. Then we plan, shoot, cut and colour it by hand, until it looks the way it felt.
          </p>
          <p className={styles.more}>
            Films with a real grade. Stills that hold up in print. Short clips made for the way people scroll. Founded by <b>{site.founder}</b>. We work with brands, events and people across the GTA, one shoot at a time or month to month.
          </p>
        </Reveal>

        <ul className={styles.kit} aria-hidden="true">
          {kit.map((k, i) => (
            <Reveal as="li" key={k.art} delay={i * 90}>
              <Sketch name={k.art} />
              <span>{k.label}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
