// Facts about the studio that more than one page needs.
export const site = {
  name: "Filmed by Nova",
  url: "https://filmedbynova.ca",
  email: "hello@filmedbynova.ca",
  instagram: "https://www.instagram.com/filmedbynova/",
  instagramHandle: "@filmedbynova",
  tagline: "Find the light. Tell the story.",
  founder: "Joniel Chisholm",
  place: "Mississauga, Ontario",
  /** Google Analytics 4 Measurement ID. Public by design. */
  analyticsId: "G-JWFGCKSZ8Q",
  /** Web3Forms public form key. It only identifies the inbox the forms post to. */
  formKey: "87d7b9b4-07a6-4d94-95db-45433ee4968d",
  formEndpoint: "https://api.web3forms.com/submit",
} as const;

export const serviceLinks = [
  { href: "/weddings", label: "Weddings" },
  { href: "/events", label: "Events" },
  { href: "/brand-content", label: "Brand content" },
  { href: "/real-estate", label: "Real estate" },
  { href: "/headshots", label: "Headshots" },
] as const;
