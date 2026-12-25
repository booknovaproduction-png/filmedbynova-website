import { Kit, kitHost } from "@/components/art/Kit";
import type { Metadata } from "next";
import Link from "next/link";
import { AddOns } from "@/components/pricing/AddOns";
import { PriceList } from "@/components/pricing/PriceList";
import { PriceNote } from "@/components/pricing/PriceNote";
import styles from "@/components/pricing/PricingPage.module.css";
import { PricingTabs, type PricingTab } from "@/components/pricing/PricingTabs";
import { Arrow } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import {
  catalog,
  priceNote,
  servicePageFor,
  type Medium,
} from "@/data/pricing";
import { site } from "@/data/site";

/** The lowest one-off price for a medium across the whole catalog, as the catalog writes it. */
function lowest(medium: Medium): string {
  const prices = catalog
    .flatMap((need) => need.groups)
    .filter((group) => group.medium === medium)
    .flatMap((group) => group.tiers)
    .filter((tier) => !tier.small)
    .map((tier) => tier.price);
  const amount = (price: string) => Number(price.replace(/[^0-9.]/g, ""));
  return prices.reduce(
    (low, price) => (amount(price) < amount(low) ? price : low),
    prices[0] ?? "",
  );
}

const title = "Video and Photography Prices in Mississauga · Filmed by Nova";
const description = `Every Filmed by Nova package and price on one page. Photography starts at ${lowest("photo")} and video starts at ${lowest("video")}, in Mississauga and across the GTA. We reply within a day.`;
const url = `${site.url}/pricing/`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_CA",
    url,
    title,
    description,
    images: [{ url: "/thumb.jpg", width: 1200, height: 630 }],
  },
};

const tabs: PricingTab[] = catalog.map((need) => {
  const more = servicePageFor[need.id];
  return {
    id: need.id,
    label: need.label,
    content: (
      <>
        <PriceList need={need} />
        <p className={styles.more}>
          <Link
            className="tlink quiet"
            href={`/${more.slug}`}
            data-track="svc_page"
            data-label={need.id}
          >
            {more.label} <Arrow />
          </Link>
        </p>
      </>
    ),
  };
});

export default function PricingPage() {
  return (
    <>
      <section className={styles.top}>
        <div className="wrap">
          <div className={kitHost}>
            <Kit name="slate" label="Slate & shot list" place="top" />
            <div className={styles.head}>
              <h1 className="h1">
                Every price, <em>in plain sight.</em>
              </h1>
              <p className="lede">
                Pick a package to book it with a 50% deposit, which goes toward the full price.
              </p>
            </div>
          </div>
          <PricingTabs tabs={tabs} label="What are you shooting?" />
        </div>
      </section>

      <section className={`section ${styles.addons}`} id="add-ons">
        <div className={`wrap ${kitHost}`}>
          <Kit name="support" label="Support & movement" side="left" />
          <Reveal className="section-head">
            <h2 className="h2">Add-ons</h2>
          </Reveal>
          <AddOns />
          <PriceNote note={priceNote} label="pricing" />
        </div>
      </section>
    </>
  );
}
