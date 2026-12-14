"use client";

import { useState, type MouseEvent } from "react";
import { FilmPlayer } from "@/components/media/FilmPlayer";
import { filmSrc, type Film } from "@/data/films";
import { track } from "@/lib/track";
import styles from "./FilmSwitcher.module.css";

/** Width over height of a frame shape such as "16/9". */
function shape(ratio: Film["ratio"]): number {
  const [w = "16", h = "9"] = ratio.split("/");
  return Number(w) / Number(h);
}

/**
 * A handful of films with one player. Only the chosen film plays. The list beside it switches films.
 * Each list entry is a plain link to the film file, so it still opens with JavaScript off.
 */
export function FilmSwitcher({ films }: { films: Film[] }) {
  const [current, setCurrent] = useState(films[0]?.id);
  const [picked, setPicked] = useState(false);
  const film = films.find((f) => f.id === current) ?? films[0];
  if (!film) return null;

  // The stage is as tall as the tallest film in the set needs, so switching films never moves the page.
  const shapes = films.map((f) => shape(f.ratio));
  const tallest = Math.min(...shapes);
  const set = shapes.every((s) => s < 1) ? "tall" : shapes.every((s) => s >= 1) ? "wide" : "mixed";

  const pick = (e: MouseEvent<HTMLAnchorElement>, next: Film) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setCurrent(next.id);
    setPicked(true);
    track("film_open", { label: next.title });
  };

  return (
    <div className={styles.reel} data-set={set}>
      <div className={styles.stage} data-shape={shape(film.ratio) < 1 ? "tall" : "wide"} style={{ ["--reserve" as string]: String(tallest) }}>
        <FilmPlayer key={film.id} film={film} className={styles.frame} startWithSound={picked} />
      </div>

      <ol className={styles.list} aria-label="Films">
        {films.map((f) => (
          <li key={f.id}>
            <a className={styles.item} href={filmSrc(f)} aria-current={f.id === film.id ? "true" : undefined} onClick={(e) => pick(e, f)}>
              <span className={styles.title}>{f.title}</span>
              <span className={styles.meta}>
                {f.tag} · {f.length}
              </span>
              <span className={styles.line}>{f.line}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
