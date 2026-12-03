// Reusable JSON-LD schema builder for tool pages.
// Produces SoftwareApplication, BreadcrumbList, and (when visible) FAQPage nodes
// as an array of graph entries ready to be merged into a single @graph script tag.
export function buildToolJsonLd({ locale, origin, tool, breadcrumbs, faqs }) {
  const graph = [];

  // a) SoftwareApplication
  graph.push({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    description: tool.description,
    url: tool.canonicalUrl,
    inLanguage: locale,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web, iOS, Android, Windows, macOS',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  });

  // c) BreadcrumbList
  graph.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: b.name,
      item: b.url,
    })),
  });

  // b) FAQPage — only render when the page actually displays those exact Q&As visibly
  // (Google requires visible parity between JSON-LD and on-page content).
  if (faqs && faqs.length > 0) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: locale,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    });
  }

  return graph;
}
