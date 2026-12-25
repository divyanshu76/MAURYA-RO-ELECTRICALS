const PRODUCTION_URL = "https://mauryatech.shop";

/** Every production build uses the live domain, so localhost can only appear in `npm run dev`. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? PRODUCTION_URL : "http://localhost:3000")
).replace(/\/+$/, "");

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
  /**
   * Opening hours, Asia/Kolkata, confirmed by the owner on 24 December 2026. Use exactly the same hours on Google.
   * With `confirmed` set to false they disappear from every page and from structured data.
   */
  hours: {
    confirmed: true as boolean,
    open: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "17:00" },
    lines: [
      { days: "Monday to Saturday", time: "9:00 AM to 5:00 PM" },
      { days: "Sunday", time: "Closed" },
    ],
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
    /** The verified Google Business Profile. The number is its public Maps id, which survives edits to the listing. */
    placeUrl: "https://www.google.com/maps?cid=4827083866675807996",
    embedUrl: "https://www.google.com/maps?cid=4827083866675807996&output=embed",
  },
} as const;

export const addressLine = `${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.pin}`;
export const ownerPhotoUrl = `${siteUrl}/images/ram-bhavan-maurya.webp`;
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
