import type { Metadata } from "next";
import Link from "next/link";
import { ContactSection } from "@/components/contact-section";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { Process } from "@/components/process";
import { QuoteButton } from "@/components/quote/quote-button";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { services } from "@/lib/services";

const page = {
  title: "Contact and Directions in Ratanpura and Mau",
  description:
    "Call or WhatsApp +91 96549 22408 about wiring, lighting, plumbing or RO installation. Ratanpura Sabzi Mandi, NH 36, Mau, Uttar Pradesh 221706.",
  path: "/contact",
};
export const metadata: Metadata = pageMetadata(page);

export default function ContactPage() {
  return (
    <>
      <JsonLd data={pageSchema(page, "ContactPage")} />
      <PageHero tone="slate" crumb={{ name: "Contact", path: page.path }} lines={["Call, message", "or visit"]}>
        <p className="mt-7 max-w-[46ch] text-lead">WhatsApp is easiest, because you can send photos. If you would rather talk, call.</p>
        <QuoteButton className="mt-9 w-full sm:w-auto" />
      </PageHero>
      <ContactSection heading="A quotation, or a quick question" intro="Both open as a WhatsApp message for you to check and send. For a purifier, a switchboard or a pipe, a photo often says more than a paragraph." />
      <Panel tone="mist">
        <h2 data-reveal="title" className="max-w-[18ch] text-section">What to have ready</h2>
        <p data-reveal="text" className="mb-10 mt-5 max-w-[52ch] text-lead">These details help us understand the work before a visit. Send what you have. The rest can wait.</p>
        <ul data-reveal="cards" className="grid gap-5 sm:grid-cols-2 lg:gap-6">
          {services.map((service) => (
            <li key={service.slug} className="rounded-[var(--radius-card)] bg-frost p-8 shadow-card lg:p-10">
              <h3 className="font-display text-card font-normal"><Link className="link" href={`/${service.slug}`}>{service.short}</Link></h3>
              <ul className="mt-5 divide-y divide-slate/25">{service.send.map((item) => <li key={item} className="py-2.5">{item}</li>)}</ul>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel tone="slate">
        <h2 data-reveal="title" className="max-w-[16ch] text-section">What happens after you write</h2>
        <Process />
      </Panel>
    </>
  );
}
