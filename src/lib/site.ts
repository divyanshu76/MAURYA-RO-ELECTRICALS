function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();

/** Single source of truth for business facts. Checked against the Udyam certificate. */
export const business = {
  name: "MAURYA RO & ELECTRICALS",
  alternateName: "MAURYA RO AND ELECTRICALS",
  owner: "Ram Bhavan Maurya",
  experienceSince: 2009,
  phone: { e164: "+919654922408", display: "+91 96549 22408", whatsapp: "919654922408" },
  email: "rakhimaurya2010@gmail.com",
  address: {
    street: "Ratanpura Sabzi Mandi, NH 36",
    city: "Mau",
    state: "Uttar Pradesh",
    pin: "221706",
    country: "IN",
  },
  udyam: {
    number: "UDYAM-UP-55-0075941",
    type: "Micro",
    activity: "Services",
    registered: { iso: "2026-12-23", display: "23 December 2026" },
    commenced: { iso: "2024-08-03", display: "3 August 2024" },
    verifyUrl: "https://udyamregistration.gov.in/Udyam_Verify.aspx",
  },
  maps: {
    /**
     * Paste the Google Business Profile links here once the listing exists:
     * placeUrl = Share > Copy link, embedUrl = Share > Embed a map > the src value.
     * Until then the map shows the town of Ratanpura, so no pin is invented.
     */
    placeUrl: "",
    embedUrl: "",
  },
} as const;

export const addressLine = `${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.pin}`;
export const telHref = `tel:${business.phone.e164}`;
export const mailHref = `mailto:${business.email}`;

// Google does not recognise "Ratanpura Sabzi Mandi" yet and shows the wrong area for it, so search for the town.
const query = encodeURIComponent("Ratanpura, Mau, Uttar Pradesh 221706");
export const hasExactPin: boolean = Boolean(business.maps.embedUrl);
export const mapEmbedUrl: string =
  business.maps.embedUrl || `https://www.google.com/maps?q=${query}&z=14&output=embed`;
export const mapLinkUrl: string =
  business.maps.placeUrl || `https://www.google.com/maps/search/?api=1&query=${query}`;

export const navigation = [
  { href: "/electrical-installation", label: "Wiring" },
  { href: "/lighting-installation", label: "Lighting" },
  { href: "/plumbing-installation", label: "Plumbing" },
  { href: "/ro-installation", label: "RO purifier" },
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
