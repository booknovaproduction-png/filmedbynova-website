import type { NeedId } from "./pricing";

export type FilmId = "coffee" | "market" | "bakery" | "catering" | "softball" | "world" | "talking" | "life" | "night";

export interface Film {
  id: FilmId;
  /** File stem in /media: `${file}.mp4`, `${file}-poster.webp`, `${file}-poster.jpg`. */
  file: string;
  /** Frame shape as width/height. */
  ratio: "9/16" | "16/9" | "4/3";
  title: string;
  /** Kind of work, such as "Event recap". */
  tag: string;
  /** Running time, such as "0:19". */
  length: string;
  /** One sentence shown under the player on the homepage. */
  sub: string;
  /** A shorter line used on service pages. */
  line: string;
  hasAudio: boolean;
  /** The price list this film belongs to, if it is client work of that kind. */
  need: NeedId | null;
  /** Text of the link to that price list, such as "Event video from $750". */
  cta: string;
}

/** Every film on the site, in homepage order. */
export const films: Film[] = [
  { id: "coffee", file: "coffee-bar", ratio: "9/16", title: "Event Coffee Bar", tag: "Event recap", length: "0:19", sub: "A mobile coffee bar at a corporate summit, cut into a 19-second recap.", line: "A mobile coffee bar at a corporate summit", hasAudio: true, need: "events", cta: "Event video from $750" },
  { id: "market", file: "market", ratio: "9/16", title: "Community Market", tag: "Event recap", length: "0:23", sub: "A local outdoor vendor market, told in 23 seconds.", line: "A local outdoor vendor market", hasAudio: true, need: "events", cta: "Event video from $750" },
  { id: "bakery", file: "bakery", ratio: "9/16", title: "Cookie Bakery", tag: "Brand reel", length: "0:34", sub: "A brand reel for a local cookie shop.", line: "A brand reel for a local cookie shop", hasAudio: true, need: "brands", cta: "Brand reels from $350" },
  { id: "catering", file: "catering", ratio: "9/16", title: "Catering Company", tag: "Brand reel", length: "0:24", sub: "A brand reel for a catering company.", line: "A brand reel for a catering company", hasAudio: true, need: "brands", cta: "Brand reels from $350" },
  { id: "softball", file: "softball", ratio: "16/9", title: "Company Softball Day", tag: "Event recap film", length: "0:21", sub: "A company softball match, cut into a recap film.", line: "A company softball match", hasAudio: true, need: "events", cta: "Event films from $750" },
  { id: "world", file: "world-is-yours", ratio: "16/9", title: "The World Is Yours", tag: "Personal · Short film", length: "0:17", sub: "A short film, shot and graded in-house.", line: "A short film, shot and graded in-house", hasAudio: false, need: null, cta: "" },
  { id: "talking", file: "talking-head", ratio: "9/16", title: "Talking-Head Setup", tag: "Personal · Talking head", length: "1:06", sub: "Two lights, one voice. A setup for creators and founders.", line: "A two-light setup for creators and founders", hasAudio: false, need: "brands", cta: "Creator and founder content from $350" },
  { id: "life", file: "documenting-life", ratio: "4/3", title: "Documenting Life", tag: "Personal · Travel film", length: "0:26", sub: "A travel film, shot and graded in-house.", line: "A travel film, shot and graded in-house", hasAudio: false, need: null, cta: "" },
  { id: "night", file: "night-ride", ratio: "16/9", title: "Night Ride", tag: "Personal · Colour study", length: "0:16", sub: "A colour study in slow motion, shot at the CNE.", line: "A colour study in slow motion", hasAudio: false, need: null, cta: "" },
];

export function filmById(id: FilmId): Film {
  const f = films.find((x) => x.id === id);
  if (!f) throw new Error(`Unknown film: ${id}`);
  return f;
}

export const filmSrc = (f: Film) => `/media/${f.file}.mp4`;
export const filmPoster = (f: Film) => `/media/${f.file}-poster.webp`;
export const filmPosterJpg = (f: Film) => `/media/${f.file}-poster.jpg`;
