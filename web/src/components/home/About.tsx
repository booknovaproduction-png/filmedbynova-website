import { Kit, kitHost } from "@/components/art/Kit";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/data/site";
import styles from "./About.module.css";
import { Kicker } from "@/components/ui/Kicker";
import { Words } from "@/components/ui/Words";

export function About() {
  const more = (
    <>
      Films with a real grade. Stills that hold up in print. Short clips made for the way people scroll. We work with brands, events and people across the GTA, one shoot at a time or month to month.
    </>
  );

  // The second paragraph is written twice: in the open on wider screens, behind "More about us" on phones.
  return (
    <section id="about" className="section">
      <div className={`wrap ${kitHost}`}>
        <Kit name="light" label="Lighting & grip" place="light" side="left" />
        <Reveal className={styles.copy}>
          <Kicker>About</Kicker>
          <h2 className="sr">About Filmed by Nova</h2>
          <Words as="p" className={styles.statement}>
            We’re a small studio in Mississauga, led by {site.founder}. We plan the shots, film them, then cut and colour the final edit ourselves.
          </Words>
          <p className={styles.more}>{more}</p>
          <details className={styles.fold}>
            <summary>
              <span className="tlink quiet">More about us</span>
            </summary>
            <p className={styles.more}>{more}</p>
          </details>
        </Reveal>
      </div>
    </section>
  );
}
