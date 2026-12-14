import type { Rich } from "@/data/services";

/** A two-part heading: plain words, then the part set in the gold italic. Goes inside an h1 or h2. */
export function RichText({ value }: { value: Rich }) {
  return (
    <>
      {value.text} <em>{value.em}</em>
    </>
  );
}
