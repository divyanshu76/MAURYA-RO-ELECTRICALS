import type { Metadata } from "next";
import { addressLine, business, mapLinkUrl, siteUrl } from "./site";
import { services, type Service } from "./services";

export function pageMetadata(input: { title: string; description: string; path: string }): Metadata {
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
      images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: `${business.name}, Ratanpura, Mau` }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/images/og.jpg"] },
  };
}

const businessId = `${siteUrl}/#business`;

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": businessId,
    name: business.name,
    alternateName: business.alternateName,
    url: siteUrl,
    image: `${siteUrl}/images/og.jpg`,
    logo: `${siteUrl}/icon.svg`,
    telephone: business.phone.e164,
    email: business.email,
    founder: { "@type": "Person", name: business.owner },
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
    areaServed: { "@type": "City", name: "Mau, Uttar Pradesh" },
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
    areaServed: { "@type": "City", name: "Mau, Uttar Pradesh" },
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
