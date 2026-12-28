import { PAGE, SITE } from "../config/site";
import { FAQS, SERVICES } from "../content/copy";

type Json = Record<string, unknown>;

/** Builds the JSON-LD graph embedded into the prerendered HTML. */
export function structuredData(): Json {
  const pageUrl = `${SITE.url}/`;
  const orgId = `${SITE.url}/#organization`;
  const siteId = `${SITE.url}/#website`;

  const organization: Json = {
    "@type": ["Organization", "ProfessionalService"],
    "@id": orgId,
    name: SITE.name,
    alternateName: SITE.socialHandle,
    url: pageUrl,
    description: PAGE.description,
    logo: { "@type": "ImageObject", url: `${SITE.url}/icons/icon-512.png`, width: 512, height: 512 },
    image: `${SITE.url}/og-image.png`,
    sameAs: [SITE.links.linkedin, SITE.links.instagram, SITE.links.x, SITE.links.github],
    knowsAbout: [
      "Motion graphics",
      "Video production",
      "Logo animation",
      "Brand identity in motion",
      "Creative coding",
      "WebGL",
      "Web design",
    ],
    makesOffer: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.summary },
    })),
  };

  const website: Json = {
    "@type": "WebSite",
    "@id": siteId,
    url: pageUrl,
    name: SITE.name,
    inLanguage: "en",
    publisher: { "@id": orgId },
  };

  const webpage: Json = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: PAGE.title,
    description: PAGE.description,
    isPartOf: { "@id": siteId },
    about: { "@id": orgId },
    inLanguage: "en",
  };

  const faq: Json = {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return { "@context": "https://schema.org", "@graph": [organization, website, webpage, faq] };
}
