export interface Still {
  id: string;
  /** Small version for rows and grids (640px wide WebP). */
  thumb: string;
  /** Large version for the photo viewer. */
  full: string;
  alt: string;
  width: number;
  height: number;
}

const photo = (n: string, alt: string): Still => ({ id: `photo-${n}`, thumb: `/media/photo-${n}-640.webp`, full: `/media/photo-${n}.jpg`, alt, width: 640, height: 800 });
const portrait = (n: string, alt: string, height = 800): Still => ({ id: `portrait-${n}`, thumb: `/media/portrait-${n}-640.webp`, full: `/media/portrait-${n}-1400.jpg`, alt, width: 640, height });

export const eventStills: Still[] = [
  photo("03784", "Speaker smiling on stage at the summit"),
  photo("03630", "Bartender pouring blue drinks into gold cups"),
  photo("03671", "Guests holding branded summit cups"),
  photo("02976", "Barista with a portafilter at a dark espresso bar"),
  photo("03694", "Coffee grinder on the bar"),
  photo("03688", "Coffee cups handed across the bar"),
];

export const portraits: Still[] = [
  portrait("04620", "Smiling studio portrait on a grey backdrop"),
  portrait("04924", "Bold portrait against a red backdrop", 853),
  portrait("04694", "Moody low-key portrait on a black backdrop"),
  portrait("04568", "Relaxed headshot in a white tee", 853),
];

const pick = (list: Still[], id: string): Still => {
  const s = list.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown still: ${id}`);
  return s;
};

/** The homepage row: events and portraits, mixed. */
export const homeStills: Still[] = [
  pick(eventStills, "photo-03784"),
  pick(portraits, "portrait-04620"),
  pick(eventStills, "photo-03630"),
  pick(portraits, "portrait-04924"),
  pick(eventStills, "photo-03671"),
  pick(eventStills, "photo-02976"),
  pick(portraits, "portrait-04694"),
  pick(eventStills, "photo-03694"),
  pick(portraits, "portrait-04568"),
  pick(eventStills, "photo-03688"),
  photo("03631", "Blue drink being poured over gold cups"),
];
