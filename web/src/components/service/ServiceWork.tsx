import { Kit, kitHost } from "@/components/art/Kit";
import { Stills } from "@/components/media/Stills";
import { Reveal } from "@/components/ui/Reveal";
import { filmById } from "@/data/films";
import type { ServiceWork as Work } from "@/data/services";
import { FilmSwitcher } from "./FilmSwitcher";
import { RichText } from "./RichText";
import styles from "./ServiceWork.module.css";
import { Kicker } from "@/components/ui/Kicker";
import { Words } from "@/components/ui/Words";

/** Films and photographs of this kind of work. One film plays at a time. */
export function ServiceWork({ work }: { work: Work }) {
  const films = work.films.map(filmById);
  const hasStills = work.stills.length > 0;
  // A handful of photos sit in a grid. A longer set becomes a row that scrolls sideways, edge to edge.
  const row = work.stills.length > 4;
  const stills = <Stills stills={work.stills} layout={row ? "row" : "grid"} label={work.stillsHeading || work.kicker} />;

  return (
    <section className="section" id="work">
      <div className={`wrap ${kitHost}`}>
        <Kit name="monitor" label="Monitoring & focus" side="left" />
        <Reveal className={`section-head ${styles.head}`}>
          <Kicker>{work.kicker}</Kicker>
          <Words as="h2" className="h2">
            {RichText({ value: work.heading })}
          </Words>
          {work.note ? <p className="lede">{work.note}</p> : null}
        </Reveal>
        {films.length > 0 ? <FilmSwitcher films={films} /> : null}
      </div>
      {hasStills ? (
        <div className={films.length > 0 ? styles.below : undefined}>
          {work.stillsHeading ? (
            <div className="wrap">
              <h3 className={`kicker ${styles.stillsHead}`}>{work.stillsHeading}</h3>
            </div>
          ) : null}
          {row ? stills : <div className="wrap">{stills}</div>}
        </div>
      ) : null}
    </section>
  );
}
