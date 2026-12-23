import { business } from "./site";

export interface Inquiry {
  name: string;
  service: string;
  location: string;
  requirement: string;
}

export type InquiryErrors = Partial<Record<keyof Inquiry, string>>;

export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${business.phone.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function inquiryMessage(inquiry: Inquiry): string {
  return [
    `Hello ${business.name}, I would like to ask about an installation.`,
    "",
    `Name: ${inquiry.name}`,
    `Installation: ${inquiry.service}`,
    `Location: ${inquiry.location}`,
    `Requirement: ${inquiry.requirement}`,
  ].join("\n");
}

/** Message used by one-tap buttons, with blanks for the customer to fill in. */
export function quickMessage(service = ""): string {
  return inquiryMessage({ name: "", service, location: "", requirement: "" });
}

export function validateInquiry(inquiry: Inquiry, services: readonly string[]): InquiryErrors {
  const errors: InquiryErrors = {};
  if (inquiry.name.length < 2) errors.name = "Enter your name.";
  else if (inquiry.name.length > 80) errors.name = "Keep your name under 80 characters.";
  if (!services.includes(inquiry.service)) errors.service = "Choose an installation.";
  if (inquiry.location.length < 3) errors.location = "Enter your village, mohalla or landmark.";
  else if (inquiry.location.length > 160) errors.location = "Keep the location under 160 characters.";
  if (inquiry.requirement.length < 10)
    errors.requirement = "Describe the work in a few words (at least 10 characters).";
  else if (inquiry.requirement.length > 800)
    errors.requirement = "Keep the description under 800 characters.";
  return errors;
}
