"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExpandIcon, PlayIcon } from "@/components/ui/icons";
import { filmPoster, filmSrc, type Film } from "@/data/films";
import { track } from "@/lib/track";
import styles from "./FilmPlayer.module.css";

interface FilmPlayerProps {
  film: Film;
  className?: string;
  /** Start playing as soon as it can, with sound. Used right after a visitor picks a film. */
  startWithSound?: boolean;
}

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

function wantsLess(): boolean {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || saveData === true;
}

/**
 * One film in a frame of its own shape. It plays silently while it is on screen,
 * and stays a still poster with a Play button for visitors who ask for less motion or data.
 */
export function FilmPlayer({ film, className, startWithSound = false }: FilmPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [needsTap, setNeedsTap] = useState(false);

  const play = useCallback(async (withSound: boolean) => {
    const v = videoRef.current;
    if (!v) return;
    if (!v.getAttribute("src")) v.src = filmSrc(film);
    v.muted = !withSound;
    setMuted(!withSound);
    try {
      await v.play();
      setNeedsTap(false);
    } catch {
      // The browser refused to start it (Low Power Mode, data saver). One tap will.
      if (withSound) {
        v.muted = true;
        setMuted(true);
      }
      setNeedsTap(true);
    }
  }, [film]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (startWithSound && film.hasAudio) {
      void play(true);
      return;
    }
    if (wantsLess() || !("IntersectionObserver" in window)) {
      setNeedsTap(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) void play(!v.muted && !v.paused);
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [film, play, startWithSound]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    track("reel_sound", { label: next ? "off" : "on" });
  };

  const fullscreen = () => {
    const v = videoRef.current as FullscreenVideo | null;
    if (!v) return;
    if (v.requestFullscreen) void v.requestFullscreen().catch(() => undefined);
    else v.webkitEnterFullscreen?.();
  };

  return (
    <div className={[styles.frame, className].filter(Boolean).join(" ")} style={{ aspectRatio: film.ratio }} data-ratio={film.ratio}>
      <video
        ref={videoRef}
        className={styles.video}
        poster={filmPoster(film)}
        muted
        loop
        playsInline
        preload="none"
        aria-label={`${film.title}. ${film.tag}, ${film.length}.`}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {needsTap && !playing ? (
        <button type="button" className={styles.play} onClick={() => void play(film.hasAudio)}>
          <PlayIcon />
          <span>Play film</span>
        </button>
      ) : null}
      <div className={styles.controls}>
        {film.hasAudio && playing ? (
          <button type="button" className={styles.chip} onClick={toggleSound} aria-pressed={!muted}>
            {muted ? "Turn sound on" : "Turn sound off"}
          </button>
        ) : (
          <span />
        )}
        <button type="button" className={styles.round} onClick={fullscreen} aria-label="Full screen">
          <ExpandIcon />
        </button>
      </div>
    </div>
  );
}
