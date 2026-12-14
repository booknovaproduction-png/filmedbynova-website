// One block of structured data for search engines. A server component, so it adds no script to the bundle.
// Every "<" is written as <, which keeps text such as "</script>" inside the data from ending the tag.
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
