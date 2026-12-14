import { About } from "@/components/home/About";
import { Contact } from "@/components/home/Contact";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { Process } from "@/components/home/Process";
import { Services } from "@/components/home/Services";
import { Work } from "@/components/home/Work";
import { JsonLd } from "@/components/seo/JsonLd";
import { faq } from "@/data/faq";
import { businessJsonLd, faqJsonLd } from "@/lib/jsonld";

export const metadata = {
  alternates: { canonical: "https://filmedbynova.ca/" },
};

// The homepage, in the order a new visitor needs it: what we do, proof, price, how, who, questions, contact.
export default function HomePage() {
  return (
    <>
      <JsonLd data={businessJsonLd} />
      <JsonLd data={faqJsonLd(faq)} />
      <Hero />
      <Work />
      <Services />
      <Process />
      <About />
      <Faq />
      <Contact />
    </>
  );
}
