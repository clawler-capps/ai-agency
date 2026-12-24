// schema.org data, built only from facts the site already states.
import { FOUNDER } from "@/lib/site";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const ORG = `${SITE_URL}/#organization`;
const PERSON = `${SITE_URL}/#founder`;

// No street address, phone, hours or profiles are published, so none are listed.
export const siteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": ORG,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      image: `${SITE_URL}/og.png`,
      description:
        "AI coaching, assessments, Build Days and embedded AI leadership for owner-run businesses and teams inside larger companies.",
      email: FOUNDER.email,
      address: { "@type": "PostalAddress", addressLocality: "Sacramento", addressRegion: "CA", addressCountry: "US" },
      areaServed: [
        { "@type": "City", name: "Sacramento" },
        { "@type": "Country", name: "United States" },
        { "@type": "Country", name: "Canada" },
      ],
      founder: { "@id": PERSON },
    },
    {
      "@type": "Person",
      "@id": PERSON,
      name: FOUNDER.name,
      jobTitle: "Founder",
      url: `${SITE_URL}/about`,
      image: `${SITE_URL}${FOUNDER.headshot}`,
      worksFor: { "@id": ORG },
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "Massachusetts Institute of Technology" },
        { "@type": "CollegeOrUniversity", name: "University of California San Diego" },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "en-US",
      publisher: { "@id": ORG },
    },
  ],
};

export function breadcrumbs(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
    ],
  };
}

export function faqPage(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

// Prices as shown on /pricing. Change them here when the page changes.
const service = (name: string, anchor: string, price: object) => ({
  "@type": "Service",
  name,
  url: `${SITE_URL}/pricing#${anchor}`,
  provider: { "@id": ORG },
  areaServed: { "@type": "City", name: "Sacramento" },
  offers: { "@type": "Offer", priceCurrency: "USD", ...price },
});
const spec = (p: object) => ({ priceSpecification: { "@type": "PriceSpecification", priceCurrency: "USD", ...p } });

export const servicesSchema = {
  "@context": "https://schema.org",
  "@graph": [
    service("AI Leverage Assessment", "assess", { price: 997 }),
    service("AI Fluency Coaching", "enable", { price: 1500 }),
    service("AI Build Day", "build-day", spec({ minPrice: 15000, maxPrice: 85000 })),
    service("Embedded AI Partner", "lead", spec({ minPrice: 15000, unitText: "month" })),
  ],
};
