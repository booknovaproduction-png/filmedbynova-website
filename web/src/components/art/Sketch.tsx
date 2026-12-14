import styles from "./Sketch.module.css";
import { sketches, type SketchName } from "./sketches";

interface SketchProps {
  name: SketchName;
  className?: string;
}

/**
 * A gold line sketch. Purely decorative, so it is hidden from screen readers.
 * Inside a <Reveal> it draws itself once as it comes into view.
 */
export function Sketch({ name, className }: SketchProps) {
  const art = sketches[name];
  return (
    <svg
      className={[styles.sketch, className].filter(Boolean).join(" ")}
      viewBox={art.viewBox}
      aria-hidden="true"
      focusable="false"
      // The markup is our own static artwork from sketches.ts, never user input.
      dangerouslySetInnerHTML={{ __html: art.body }}
    />
  );
}
