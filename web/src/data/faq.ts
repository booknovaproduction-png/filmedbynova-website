export interface Question {
  q: string;
  a: string;
}

/**
 * Homepage questions. The first four show at once and the rest sit behind "More questions".
 * Price and booking come later because the page answers both before the visitor reaches this list.
 */
export const faq: Question[] = [
  { q: "How fast do I get my photos or video?", a: "Real estate photos arrive in 48 hours. Event highlight reels arrive within 2 weeks and wedding galleries within 4. For anything else, ask and we’ll give you a date before you book. In a hurry? Add 48-hour rush delivery." },
  { q: "Where do you shoot?", a: "We’re based in Mississauga and we shoot across the GTA. Further out is fine too. We quote travel separately." },
  { q: "Can you do photo and video at the same shoot?", a: "Yes. A bundle covers both in one booking and saves you $200 to $400 over booking them apart." },
  { q: "Do you offer monthly content?", a: "Yes. Retainers start at $900 a month and are billed monthly. You get regular shoots and a set number of videos each month." },
  { q: "How much does a shoot cost?", a: "Every price is listed. Stills start at $175 and video starts at $300, all in Canadian dollars. If nothing fits, ask and we’ll quote it." },
  { q: "How do I book a date?", a: "Send a booking request. It takes about two minutes. We reply within a day with our availability and a quote. A simple agreement and a 50% deposit hold your date." },
  { q: "Can I get the raw footage?", a: "Yes. Raw footage is a $200 add-on to any video package." },
  { q: "What if no package fits what I need?", a: "Then tell us what you’re planning. We’ll build a quote around it." },
];
