"use client";

import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "@/components/ui/icons";
import styles from "./Hero.module.css";

const CUES = ["pointerdown", "touchend", "click", "keydown", "scroll", "visibilitychange"] as const;

/**
 * The silent film behind the hero. Phones get a smaller file.
 * Some phones refuse to start any video on their own (iOS Low Power Mode, data savers),
 * so if it has not started after a moment we show a Play button, and we try again on the first touch.
 */
export function HeroFilm() {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [on, setOn] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || saveData) {
      setNeedsTap(true);
      return;
    }

    let played = false;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("webkit-playsinline", "");
    v.preload = "auto";
    v.src = window.matchMedia("(max-width: 760px)").matches ? "/media/hero-sm.mp4" : "/media/hero.mp4";

    const attempt = () => {
      if (played || document.visibilityState === "hidden") return;
      v.play().catch(() => undefined);
    };
    const stopListening = () => {
      CUES.forEach((c) => document.removeEventListener(c, attempt, true));
      window.removeEventListener("pageshow", attempt);
      v.removeEventListener("canplay", attempt);
    };
    const onPlaying = () => {
      played = true;
      setOn(true);
      setNeedsTap(false);
      stopListening();
    };

    v.addEventListener("playing", onPlaying);
    v.addEventListener("canplay", attempt);
    CUES.forEach((c) => document.addEventListener(c, attempt, { capture: true, passive: true }));
    window.addEventListener("pageshow", attempt);
    attempt();
    const wait = window.setTimeout(() => {
      if (!played) setNeedsTap(true);
    }, 2600);

    // Rest the film while the hero is off screen.
    const io = new IntersectionObserver(([entry]) => {
      if (!entry || !played) return;
      if (entry.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    });
    io.observe(v);

    return () => {
      window.clearTimeout(wait);
      io.disconnect();
      stopListening();
      v.removeEventListener("playing", onPlaying);
    };
  }, []);

  const playNow = () => {
    const v = ref.current;
    if (!v) return;
    if (!v.getAttribute("src")) v.src = window.matchMedia("(max-width: 760px)").matches ? "/media/hero-sm.mp4" : "/media/hero.mp4";
    v.muted = true;
    v.play()
      .then(() => {
        setOn(true);
        setNeedsTap(false);
      })
      .catch(() => undefined);
  };

  return (
    <>
      <video ref={ref} className={on ? `${styles.video} ${styles.on}` : styles.video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      {needsTap && !on ? (
        <button type="button" className={styles.play} onClick={playNow}>
          <PlayIcon />
          <span>Play film</span>
        </button>
      ) : null}
    </>
  );
}
