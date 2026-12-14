"use client";

import Link from "next/link";
import { useState } from "react";
import { FilmPlayer } from "@/components/media/FilmPlayer";
import { Stills } from "@/components/media/Stills";
import { Arrow, InstagramIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { films, type FilmId } from "@/data/films";
import { site } from "@/data/site";
import { homeStills } from "@/data/stills";
import { track } from "@/lib/track";
import styles from "./Work.module.css";
import { Kit, kitHost } from "@/components/art/Kit";

/** How many films show before "Show all films" is pressed. */
const FIRST = 4;

export function Work() {
  const [current, setCurrent] = useState<FilmId>(films[0]?.id ?? "coffee");
  const [picked, setPicked] = useState(false);
  const [all, setAll] = useState(false);
  const film = films.find((f) => f.id === current) ?? films[0];
  if (!film) return null;

  return (
    <section id="work" className="section">
      <div className={`wrap ${kitHost}`}>
        <Kit name="monitor" label="Monitoring & focus" />
        <Reveal className="section-head">
          <span className="kicker">Recent work</span>
          <h2 className="h2">
            Look first. <em>Then decide.</em>
          </h2>
        </Reveal>

        <div className={styles.reel}>
          <div className={styles.stage} data-shape={film.ratio === "9/16" ? "tall" : "wide"}>
            <FilmPlayer key={film.id} film={film} className={styles.frame} startWithSound={picked} />
          </div>

          <div className={styles.side}>
            <div className={styles.about} aria-live="polite">
              <h3 className="h3">{film.title}</h3>
              <p>{film.sub}</p>
              {film.need ? (
                <Link className="tlink" href={`/pricing#${film.need}`} data-track="film_price">
                  {film.cta} <Arrow />
                </Link>
              ) : null}
            </div>

            <ol className={all ? `${styles.list} ${styles.open}` : styles.list} aria-label="Films">
              {films.map((f, i) => (
                <li key={f.id} className={i >= FIRST ? styles.extra : undefined}>
                  <button
                    type="button"
                    className={styles.item}
                    aria-current={f.id === film.id ? "true" : undefined}
                    onClick={() => {
                      setCurrent(f.id);
                      setPicked(true);
                      track("film_open", { label: f.title });
                    }}
                  >
                    <span className={styles.title}>{f.title}</span>
                    <span className={styles.meta}>
                      {f.id === film.id ? <b>Playing</b> : null}
                      {f.tag} · {f.length}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            {!all ? (
              <button type="button" className={`tlink quiet ${styles.more}`} onClick={() => setAll(true)}>
                Show all {films.length} films
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className={styles.stills}>
        <div className={`wrap ${styles.stillsHead}`}>
          <h3 className="kicker">Stills</h3>
          <a className="tlink quiet" href={site.instagram} target="_blank" rel="noopener">
            <InstagramIcon className={styles.ig} />
            More on Instagram
          </a>
        </div>
        <Stills stills={homeStills} label="Photographs" />
      </div>
    </section>
  );
}
