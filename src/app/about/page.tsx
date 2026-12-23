import type { Metadata } from "next";
import { ContactButtons } from "@/components/contact-buttons";
import { DateLine } from "@/components/date-line";
import { ExperienceCounter } from "@/components/experience-counter";
import { Gallery } from "@/components/gallery";
import { JsonLd } from "@/components/json-ld";
import { OwnerPhoto } from "@/components/owner-photo";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { Registration } from "@/components/registration";
import { ServiceCards } from "@/components/service-cards";
import { getPhotos } from "@/lib/photos";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Ram Bhavan Maurya",
  description:
    "Ram Bhavan Maurya owns MAURYA RO & ELECTRICALS in Ratanpura, Mau. Professional experience since 2009, Udyam registered micro enterprise.",
  path: "/about",
});

export default async function AboutPage() {
  const shop = await getPhotos("shop");
  return (
    <>
      <JsonLd data={breadcrumbSchema("About", "/about")} />
      <PageHero tone="stone" lines={["A Ratanpura shop", "for wiring and water"]}>
        <p className="mb-14 mt-7 max-w-[50ch] text-lead lg:mb-20">
          MAURYA RO &amp; ELECTRICALS is at Ratanpura Sabzi Mandi on NH 36 in Mau. It is owned and run by Ram Bhavan Maurya.
        </p>
        <OwnerPhoto preload />
      </PageHero>

      <Panel tone="frost">
        <div className="grid gap-14 lg:grid-cols-[6fr_6fr] lg:gap-20">
          <ExperienceCounter />
          <div className="space-y-6 text-lead">
            <h2 data-reveal="title" className="text-section">Why wiring and water belong together</h2>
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
      <Registration tone="mist" />
      <Panel tone="frost">
        <h2 data-reveal="title" className="mb-9 max-w-[16ch] text-section">Have an installation in mind?</h2>
        <ContactButtons />
      </Panel>
    </>
  );
}
