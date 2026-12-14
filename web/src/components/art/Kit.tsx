import { Reveal } from "@/components/ui/Reveal";
import styles from "./Kit.module.css";
import { Sketch } from "./Sketch";
import type { SketchName } from "./sketches";

interface KitProps {
  name: SketchName;
  /** The small caption under the sketch on wide screens. */
  label: string;
  /**
   * Where it sits. "corner" is the gap above a section on phones and the empty corner beside its heading
   * on wider screens. The others are the same idea tuned for one section.
   */
  place?: "corner" | "cam" | "light" | "faq" | "contact";
}

/** The element a Kit is placed against. Put it on the section's wrap. */
export const kitHost = styles.host ?? "";

/**
 * A gear sketch that fills an empty space beside or above a section, and draws itself in once.
 * It is decoration, so screen readers skip it and it never takes a tap.
 */
export function Kit({ name, label, place = "corner" }: KitProps) {
  return (
    <Reveal as="figure" className={[styles.kit, place !== "corner" && styles[place]].filter(Boolean).join(" ")} aria-hidden>
      <Sketch name={name} />
      <figcaption>{label}</figcaption>
    </Reveal>
  );
}
