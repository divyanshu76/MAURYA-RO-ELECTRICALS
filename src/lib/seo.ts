import type { Metadata } from "next";
import { addressLine, business, mapLinkUrl, ownerPhotoUrl, siteUrl } from "./site";
import { services, type Question, type Service } from "./services";

export interface PageInfo {
  title: string;
  description: string;
  path: string;
}

export function pageMetadata(input: PageInfo): Metadata {
  const { title, description, path } = input;
  const fullTitle = `${title} | ${business.name}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: business.name,
      title: fullTitle,
      description,
      url: path,
      images: [{ url: "/images/og-logo.jpg", width: 1200, height: 630, alt: `${business.name} logo` }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/images/og-logo.jpg"] },
  };
}

const { hours } = business;
const businessId = `${siteUrl}/#business`;
const ownerId = `${siteUrl}/#owner`;
const areaServed = [
  { "@type": "Place", name: "Ratanpura, Mau, Uttar Pradesh" },
  { "@type": "City", name: "Mau, Uttar Pradesh" },
];

/** The real photograph shown on the About page. */
const ownerPhoto = {
  "@type": "ImageObject",
  "@id": `${siteUrl}/about#owner-photo`,
  url: ownerPhotoUrl,
  contentUrl: ownerPhotoUrl,
  width: 1536,
  height: 1024,
  caption: `${business.owner}, owner of ${business.name}`,
};

/** The owner, described once inside the business. Other schemas point here by @id. */
const owner = {
  "@type": "Person",
  "@id": ownerId,
  name: business.owner,
  url: `${siteUrl}/about`,
  image: ownerPhotoUrl,
  jobTitle: "Owner",
  description: `Owner of ${business.name} in Ratanpura, Mau, with professional installation experience since ${business.experienceSince}.`,
  knowsAbout: services.map((s) => s.name),
  worksFor: { "@id": businessId },
};

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": businessId,
    name: business.name,
    alternateName: business.alternateName,
    url: siteUrl,
    image: `${siteUrl}/images/og-logo.jpg`,
    logo: `${siteUrl}/images/logo.png`,
    telephone: business.phone.e164,
    email: business.email,
    founder: owner,
    foundingDate: business.udyam.commenced.iso,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.street,
      addressLocality: business.address.city,
      addressRegion: business.address.state,
      postalCode: business.address.pin,
      addressCountry: business.address.country,
    },
    hasMap: mapLinkUrl,
    ...(hours.confirmed && {
      openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: hours.open.days, opens: hours.open.opens, closes: hours.open.closes },
    }),
    areaServed,
    identifier: { "@type": "PropertyValue", propertyID: "Udyam Registration Number", value: business.udyam.number },
    description: `Home wiring, lighting, plumbing and RO water purifier installation at ${addressLine}.`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, url: `${siteUrl}/${s.slug}` },
      })),
    },
  };
}

export function serviceSchema(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.name,
    description: service.metaDescription,
    url: `${siteUrl}/${service.slug}`,
    provider: { "@type": "HomeAndConstructionBusiness", "@id": businessId, name: business.name },
    areaServed,
  };
}

type PageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";

export function pageSchema(page: PageInfo, type: PageType = "WebPage") {
  const url = page.path === "/" ? siteUrl : `${siteUrl}${page.path}`;
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: "en-IN",
    isPartOf: { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: business.name, url: siteUrl },
    about: { "@id": businessId },
    ...(type === "AboutPage" && { mainEntity: { "@id": ownerId }, primaryImageOfPage: ownerPhoto }),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: business.name,
    alternateName: business.alternateName,
    url: siteUrl,
    inLanguage: "en-IN",
    publisher: { "@id": businessId },
  };
}

/** Only for questions whose answers are printed on the same page. */
export function faqSchema(questions: Question[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export function breadcrumbSchema(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name, item: `${siteUrl}${path}` },
    ],
  };
}
