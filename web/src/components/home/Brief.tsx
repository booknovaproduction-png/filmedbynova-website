"use client";

import Link from "next/link";
import { useState } from "react";
import { Kit, kitHost } from "@/components/art/Kit";
import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow, ChevronIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { fromPrice, needById, type Medium, type NeedId } from "@/data/pricing";
import { track } from "@/lib/track";
import styles from "./Brief.module.css";

type Want = Medium;

const needs: { id: NeedId; text: string }[] = [
  { id: "brands", text: "a brand shoot" },
  { id: "events", text: "an event" },
  { id: "weddings", text: "a wedding" },
  { id: "realestate", text: "a property listing" },
  { id: "portraits", text: "portraits" },
];
const wants: { id: Want; text: string }[] = [
  { id: "video", text: "video" },
  { id: "photo", text: "photos" },
  { id: "both", text: "both" },
  { id: "monthly", text: "monthly content" },
];

function has(need: NeedId, want: Want): boolean {
  return needById(need).groups.some((g) => g.medium === want);
}

function dollars(price: string): number {
  return Number(price.replace(/[^0-9.]/g, ""));
}

/**
 * The starting price for a kind of shoot. Where there is no bundle, "both" is the video and photo prices added up.
 * A wedding starts at the wedding day. The engagement session is named on its own, so it never reads as the price of a wedding.
 */
function startingAt(need: NeedId, want: Want): { price: string; unit?: string; note?: string } {
  if (!has(need, want)) {
    const sum = dollars(fromPrice(need, "video")) + dollars(fromPrice(need, "photo"));
    return { price: `$${sum.toLocaleString("en-CA")}` };
  }
  const tiers = needById(need).groups.find((g) => g.medium === want)?.tiers ?? [];
  const engaged = tiers.find((t) => t.name === "Engagement");
  const rest = tiers.filter((t) => t !== engaged);
  if (engaged && rest.length) {
    const day = rest.reduce((low, t) => (dollars(t.price) < dollars(low.price) ? t : low));
    return { price: day.price, note: `Engagement sessions ${engaged.price}` };
  }
  return { price: fromPrice(need, want), unit: tiers[0]?.small || undefined };
}

/** Which answers make sense for a kind of shoot. Portraits are photos only, and only some kinds have monthly plans. */
function offered(need: NeedId, want: Want): boolean {
  return has(need, want) || (want === "both" && has(need, "video") && has(need, "photo"));
}

interface PickProps<T extends string> {
  label: string;
  value: T;
  options: { id: T; text: string; off?: boolean }[];
  onChange: (value: T) => void;
}

/** The words of the sentence that can be changed. A real select sits on top, so each device shows its own picker. */
function Pick<T extends string>({ label, value, options, onChange }: PickProps<T>) {
  const current = options.find((o) => o.id === value);
  return (
    <span className={styles.pick}>
      <span aria-hidden="true">
        {current?.text}
        <ChevronIcon />
      </span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.id} value={o.id} disabled={o.off}>
            {o.text}
          </option>
        ))}
      </select>
    </span>
  );
}

/** "I’m planning a brand shoot and I need video." Two choices that turn into a starting price. This is the homepage's pricing section. */
export function Brief() {
  const [need, setNeed] = useState<NeedId>("brands");
  const [want, setWant] = useState<Want>("video");

  const start = startingAt(need, want);
  const pickNeed = (next: NeedId) => {
    const keep = offered(next, want) ? want : "photo";
    setNeed(next);
    setWant(keep);
    track("brief_change", { label: `${next} / ${keep}` });
  };
  const pickWant = (next: Want) => {
    setWant(next);
    track("brief_change", { label: `${need} / ${next}` });
  };

  return (
    <section id="pricing" className={styles.brief} aria-labelledby="brief-h">
      <div className={`wrap ${kitHost}`}>
        <Kit name="camera" label="Camera & lenses" place="cam" />
        <p className={styles.strip} aria-hidden="true">
          <span>Films</span>
          <i>✦</i>
          <span>Stills</span>
          <i>✦</i>
          <span>Stories</span>
          <i>✦</i>
          <span>Made in Mississauga</span>
        </p>
        <h2 className="sr" id="brief-h">
          Find your price
        </h2>
        <Reveal>
          <p className={styles.line}>
            I’m planning <Pick label="What are you planning?" value={need} options={needs} onChange={pickNeed} /> and I need{" "}
            <Pick label="What do you need?" value={want} options={wants.map((w) => ({ ...w, off: !offered(need, w.id) }))} onChange={pickWant} />
            <span className={styles.dot}>.</span>
          </p>
          <div className={styles.go}>
            <p className={styles.from} aria-live="polite">
              From <b>{start.price}</b>
              {start.unit ? <span className={styles.unit}> {start.unit}</span> : null}
              {start.note ? <span className={styles.note}>{start.note}</span> : null}
            </p>
            {/* The sentence already answers the first two booking steps, so the button opens the packages for that answer. */}
            <BookLink className="btn btn-primary" intent={{ need, medium: has(need, want) ? want : undefined }} data-track="brief_go" data-label={`${need} / ${want}`}>
              See the packages <Arrow />
            </BookLink>
            <Link className="tlink quiet" href={`/pricing/#${need}`} data-track="brief_prices">
              Compare every price
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
