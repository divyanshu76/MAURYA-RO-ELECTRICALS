import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { addressLine, business, mailHref, telHref } from "@/lib/site";

const page = {
  title: "Privacy Policy",
  description: "What happens to your details when you use the MAURYA RO & ELECTRICALS website, quotation and inquiry forms, WhatsApp link and map.",
  path: "/privacy-policy",
};
export const metadata: Metadata = pageMetadata(page);

const sections = [
  {
    title: "The quotation request",
    text: "The quotation form asks for your name, mobile number, location, the installation you need, a description of the work and the best time to contact you. A budget and a visit date are optional. These details stay in your browser. They are not stored on this website or sent to a server of ours. When you choose to continue, your browser places them in a WhatsApp link, and we receive them only if you press send there.",
  },
  {
    title: "The inquiry form",
    text: "The form asks for your name, the installation you need, your location and a description of the work. This website does not store those details or send them to a server of ours. When you continue, your browser places them in a WhatsApp link. We receive them only if you press send in WhatsApp.",
  },
  {
    title: "Calls, WhatsApp and email",
    text: "When you contact us we see your phone number or email address and whatever you choose to tell us. We use it to reply, visit and complete the work. We do not sell it. WhatsApp and your email or phone provider handle messages under their own privacy policies.",
  },
  {
    title: "Google Maps",
    text: "The home and contact pages include a map from Google. When it loads, Google receives your IP address and browser details, and may set cookies under Google's privacy policy.",
  },
  {
    title: "Cookies and analytics",
    text: "We do not set cookies and do not run analytics or advertising trackers on this website.",
  },
  {
    title: "Hosting",
    text: "The company hosting this website may keep standard technical logs, such as IP addresses and pages requested, for security and reliability.",
  },
  {
    title: "Photographs and reviews",
    text: "We publish a photograph of your property or a review from you only with your permission. You can ask us to remove either one at any time.",
  },
  {
    title: "Your choices",
    text: "You can ask what details of yours we hold, and ask us to correct or delete them. Contact us using the details below.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={pageSchema(page)} />
      <PageHero tone="dew" crumb={{ name: "Privacy policy", path: page.path }} lines={["Privacy policy"]}>
        <p className="mt-6">Last updated <time dateTime="2026-12-24">24 December 2026</time></p>
      </PageHero>
      <Panel tone="frost" label="Policy">
      <div className="max-w-[68ch] space-y-12">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-card">{section.title}</h2>
            <p className="mt-3 text-lead">{section.text}</p>
          </section>
        ))}
        <section>
          <h2 className="text-card">Contact</h2>
          <p className="mt-3 text-lead">
            {business.owner}, {business.name}, {addressLine}. Call <a className="link" href={telHref}>{business.phone.display}</a> or email{" "}
            <a className="link break-all" href={mailHref}>{business.email}</a>.
          </p>
        </section>
      </div>
      </Panel>
    </>
  );
}
