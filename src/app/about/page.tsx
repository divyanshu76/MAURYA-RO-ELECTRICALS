import type { Metadata } from "next";
import { ContactButtons } from "@/components/contact-buttons";
import { DateLine } from "@/components/date-line";
import { ExperienceCounter } from "@/components/experience-counter";
import { Gallery } from "@/components/gallery";
import { JsonLd } from "@/components/json-ld";
import { OwnerPhoto } from "@/components/owner-photo";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { QuoteButton } from "@/components/quote/quote-button";
import { Registration } from "@/components/registration";
import { ServiceCards } from "@/components/service-cards";
import { getPhotos } from "@/lib/photos";
import { pageMetadata, pageSchema } from "@/lib/seo";

const page = {
  title: "About Ram Bhavan Maurya",
  description:
    "Ram Bhavan Maurya owns MAURYA RO & ELECTRICALS in Ratanpura, Mau. Professional experience since 2009, Udyam registered micro enterprise.",
  path: "/about",
};
export const metadata: Metadata = pageMetadata(page);

const expectations = [
  { title: "Installation only", text: "The shop does four things: home wiring, lighting, plumbing and RO purifier installation. That keeps the planning in one place." },
  { title: "One person to speak to", text: "Your call or message goes to Ram Bhavan Maurya, who owns and runs the shop." },
  { title: "The price before the work", text: "You hear what will be installed and what it will cost before anything starts." },
  { title: "A test in front of you", text: "The circuit, tap or purifier is run while you watch, so you can see it working." },
];

export default async function AboutPage() {
  const shop = await getPhotos("shop");
  return (
    <>
      <JsonLd data={pageSchema(page, "AboutPage")} />
      <PageHero tone="stone" crumb={{ name: "About", path: page.path }} lines={["A Ratanpura shop", "for wiring and water"]}>
        <p className="mb-14 mt-7 max-w-[50ch] text-lead lg:mb-20">
          MAURYA RO &amp; ELECTRICALS is at Ratanpura Sabzi Mandi on NH 36 in Mau. It is owned and run by Ram Bhavan Maurya.
        </p>
        <OwnerPhoto preload />
      </PageHero>

      <Panel tone="frost">
        <div className="grid items-start gap-14 lg:grid-cols-[6fr_6fr] lg:gap-20">
          <ExperienceCounter />
          <div className="space-y-6 text-lead">
            <h2 data-reveal="title" className="text-section">Ram Bhavan Maurya, the owner</h2>
            <p data-reveal="text">
              Ram Bhavan Maurya has worked professionally in electrical and water installation since 2009. The shop in Ratanpura installs home wiring, lighting, plumbing and RO water purifiers across Ratanpura and Mau.
            </p>
            <h2 data-reveal="title" className="pt-6 text-section">Why wiring and water belong together</h2>
            <p data-reveal="text">
              An RO purifier is half plumbing and half electrical. It has an inlet and a drain, and it also has a pump and a power supply. A geyser is the same.
            </p>
            <p data-reveal="text">
              Planning both sides at once means the socket, the valve and the pipe end up where they should, before the wall is closed.
            </p>
          </div>
        </div>
        <DateLine />
      </Panel>

      {shop.length > 0 && (
        <Panel tone="dew">
          <h2 data-reveal="title" className="mb-12 text-section">The shop</h2>
          <Gallery photos={shop} />
        </Panel>
      )}

      <Panel tone="dew">
        <h2 data-reveal="title" className="mb-12 text-section">What we install</h2>
        <ServiceCards />
      </Panel>
      <Panel tone="stone">
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <h2 data-reveal="title" className="text-section">What you can expect</h2>
          <dl data-reveal="list">
            {expectations.map(({ title, text }) => (
              <div key={title} className="border-t border-ink/25 py-6 first:border-0 first:pt-0">
                <dt className="font-display text-card">{title}</dt>
                <dd className="mt-2 max-w-[56ch] text-lead">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Panel>
      <Registration tone="mist" />
      <Panel tone="frost">
        <h2 data-reveal="title" className="mb-9 max-w-[16ch] text-section">Have an installation in mind?</h2>
        <QuoteButton variant="deep" className="mb-3 w-full sm:w-auto" />
        <ContactButtons quiet />
      </Panel>
    </>
  );
}
