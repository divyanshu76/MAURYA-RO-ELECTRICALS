import { business } from "./site";

export const budgets = [
  "Under ₹2,000", "₹2,000 to ₹5,000", "₹5,000 to ₹10,000", "₹10,000 to ₹25,000", "₹25,000 to ₹50,000", "₹50,000 or more", "Not decided yet",
] as const;
export const contactTimes = ["Any time", "Morning", "Afternoon", "Evening"] as const;

export interface Quote {
  services: string[];
  work: string;
  budget: string;
  name: string;
  phone: string;
  location: string;
  date: string;
  time: string;
}

export type QuoteErrors = Partial<Record<keyof Quote, string>>;

export const emptyQuote: Quote = { services: [], work: "", budget: "", name: "", phone: "", location: "", date: "", time: contactTimes[0] };

/** Fields asked on each step, in the order they appear. */
export const quoteSteps: (keyof Quote)[][] = [
  ["services", "work", "budget"],
  ["name", "phone", "location", "date", "time"],
];

/** Today in India as YYYY-MM-DD, whatever the visitor's own time zone. */
export const todayInIndia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/** Ten-digit Indian mobile number, or an empty string. Accepts +91, 91 or 0 in front, and spaces or dashes. */
export function mobileNumber(input: string): string {
  const digits = input.replace(/[\s().-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}

/** One line of plain text: a typed line break cannot imitate another field of the message. */
const line = (text: string) => text.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, " ").trim();

export function validateQuote(quote: Quote, services: readonly string[]): QuoteErrors {
  const errors: QuoteErrors = {};
  const work = line(quote.work), name = line(quote.name), location = line(quote.location);
  if (!quote.services.length || !quote.services.every((s) => services.includes(s))) errors.services = "Choose at least one installation.";
  if (work.length < 10) errors.work = "Describe the work in a few words (at least 10 characters).";
  else if (work.length > 800) errors.work = "Keep the description under 800 characters.";
  if (quote.budget && !budgets.some((b) => b === quote.budget)) errors.budget = "Choose one of the budgets shown.";
  if (name.length < 2 || name.length > 80) errors.name = "Enter your full name.";
  if (!mobileNumber(quote.phone)) errors.phone = "Enter a 10-digit mobile number.";
  if (location.length < 3 || location.length > 160) errors.location = "Enter your village, mohalla or landmark.";
  if (quote.date && (!/^\d{4}-\d{2}-\d{2}$/.test(quote.date) || quote.date < todayInIndia())) errors.date = "Choose today or a later date.";
  if (!contactTimes.some((t) => t === quote.time)) errors.time = "Choose a time.";
  return errors;
}

/** Label and value pairs, used for both the review step and the WhatsApp message. */
export function quoteLines(quote: Quote): [string, string][] {
  const [year, month, day] = quote.date.split("-").map(Number);
  const date = year && month && day
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "UTC" }).format(Date.UTC(year, month - 1, day))
    : "Not decided";
  const chosen = quote.services.join(", ");
  return [
    ["Installation", quote.services.length > 1 ? `Multiple services (${chosen})` : chosen],
    ["Work", line(quote.work)],
    ["Approximate budget", quote.budget || "Not given"],
    ["Name", line(quote.name)],
    ["Phone", `+91 ${mobileNumber(quote.phone)}`],
    ["Location", line(quote.location)],
    ["Preferred visit date", date],
    ["Best time to contact", quote.time],
  ];
}

export function quoteMessage(quote: Quote): string {
  return [
    `Hello ${business.name}, I would like to request a quotation.`,
    "",
    ...quoteLines(quote).map(([label, value]) => `${label}: ${value}`),
    "",
    "The budget is my own estimate, not an agreed price.",
  ].join("\n");
}
