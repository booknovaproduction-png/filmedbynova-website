import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ServiceClose } from "@/components/service/ServiceClose";
import { ServiceFaq } from "@/components/service/ServiceFaq";
import { ServiceHero } from "@/components/service/ServiceHero";
import { ServicePrices } from "@/components/service/ServicePrices";
import { ServiceSteps } from "@/components/service/ServiceSteps";
import { ServiceWork } from "@/components/service/ServiceWork";
import { needById } from "@/data/pricing";
import { servicePageBySlug, servicePages } from "@/data/services";
import { site } from "@/data/site";
import { serviceJsonLd, serviceOffers } from "@/lib/jsonld";

// One route for the five service pages. The export writes them as weddings.html, events.html and so on,
// which are the addresses the old site used.
interface Props {
  params: Promise<{ service: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { service: string }[] {
  return servicePages.map((page) => ({ service: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service } = await params;
  const page = servicePageBySlug(service);
  if (!page) return {};
  const url = `${site.url}/${page.slug}.html`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_CA",
      url,
      title: page.title,
      description: page.description,
      images: [`${site.url}/thumb.jpg`],
    },
  };
}

export default async function ServiceRoute({ params }: Props) {
  const { service } = await params;
  const page = servicePageBySlug(service);
  if (!page) notFound();

  const structured = serviceJsonLd({
    slug: page.slug,
    service: page.service,
    types: page.types,
    description: page.description,
    crumb: page.crumb,
    nav: page.nav,
    offers: serviceOffers(needById(page.need).groups),
    faq: page.faq,
  });

  return (
    <>
      {structured.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <ServiceHero page={page} />
      {page.work ? <ServiceWork work={page.work} /> : null}
      <ServicePrices page={page} />
      <ServiceSteps />
      <ServiceFaq questions={page.faq} />
      <ServiceClose page={page} />
    </>
  );
}
