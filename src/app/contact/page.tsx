import type { Metadata } from "next";
import { ContactGrid } from "@/components/contact-section";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact and Directions, Ratanpura Mau",
  description:
    "Call or WhatsApp +91 96549 22408 about wiring, lighting, plumbing or RO installation. Ratanpura Sabzi Mandi, NH 36, Mau, Uttar Pradesh 221706.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema("Contact", "/contact")} />
      <PageHero tone="slate" lines={["Call, message", "or visit"]}>
        <p className="mt-7 max-w-[46ch] text-lead">WhatsApp is easiest, because you can send photos. If you would rather talk, call.</p>
      </PageHero>
      <Panel tone="frost" label="Inquiry form and address"><ContactGrid /></Panel>
    </>
  );
}
