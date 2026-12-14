import { Kit, kitHost } from "@/components/art/Kit";
import { PriceList } from "@/components/pricing/PriceList";
import { PriceNote } from "@/components/pricing/PriceNote";
import { Reveal } from "@/components/ui/Reveal";
import { needById } from "@/data/pricing";
import { servicePriceNote, type ServicePage } from "@/data/services";
import { RichText } from "./RichText";

/** This service's packages, straight from the catalog in data/pricing.ts. */
export function ServicePrices({ page }: { page: ServicePage }) {
  return (
    <section className="section" id="prices">
      <div className={`wrap ${kitHost}`}>
        <Kit name="slate" label="Slate & shot list" side="right" />
        <Reveal className="section-head">
          <span className="kicker">Prices</span>
          <h2 className="h2">
            <RichText value={page.pricesHeading} />
          </h2>
        </Reveal>
        <PriceList need={needById(page.need)} />
        <PriceNote note={servicePriceNote} label={page.slug} />
      </div>
    </section>
  );
}
