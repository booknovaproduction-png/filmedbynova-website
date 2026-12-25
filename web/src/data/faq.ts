export interface Question {
  q: string;
  a: string;
}

/**
 * Homepage questions. The first four show at once and the rest sit behind "More questions".
 * Price and booking come later because the page answers both before the visitor reaches this list.
 */
export const faq: Question[] = [
  { q: "How fast do I get my photos or video?", a: "Real estate photos arrive in 48 hours. Short-form clips arrive within 5 business days and brand photos within a week. Event highlight reels and brand films arrive within 2 weeks, wedding galleries within 4 and wedding films within 8. Every package includes one round of revisions, requested within 14 days of delivery. In a hurry? Add 48-hour rush delivery." },
  { q: "Where do you shoot?", a: "We’re based in Mississauga and we shoot across the GTA. Further out is fine too. We quote travel separately." },
  { q: "Can you do photo and video at the same shoot?", a: "Yes. A bundle covers both in one booking and saves you $200 to $400 over booking them apart." },
  { q: "Do you offer monthly content?", a: "Yes. Retainers start at $900 a month and are billed monthly. You get regular shoots and a set number of videos each month." },
  { q: "How much does a shoot cost?", a: "Every price is listed. Stills start at $175 and video starts at $300, all in Canadian dollars. If nothing fits, ask and we’ll quote it." },
  { q: "How do I book a date?", a: "Pick a package, choose your date and pay a 50% deposit. It goes toward the full price. We confirm within a day, and if we can’t make your date you get the deposit back." },
  { q: "Who owns the photos and video?", a: "You can use everything we deliver on your website, socials and ads, with no expiry. We keep the copyright and may share the work in our portfolio, unless you ask us not to before the shoot." },
  { q: "When is the rest due, and can I move my date?", a: "A 50% deposit holds your date. The rest is due on delivery, and your files are released once it’s paid. Need to move? Tell us at least 14 days ahead. If we’re free on the new date, your deposit moves with you." },
  { q: "Can I get the raw footage?", a: "Yes. Raw footage is a $200 add-on to any video package." },
  { q: "What if no package fits what I need?", a: "Then tell us what you’re planning. We’ll build a quote around it." },
];
