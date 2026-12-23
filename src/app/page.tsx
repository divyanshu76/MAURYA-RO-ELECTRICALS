import type { Metadata } from "next";
import Link from "next/link";
import { ContactSection } from "@/components/contact-section";
import { DateLine } from "@/components/date-line";
import { ExperienceCounter } from "@/components/experience-counter";
import { OwnerPhoto } from "@/components/owner-photo";
import { Panel } from "@/components/panel";
import { Process } from "@/components/process";
import { JsonLd } from "@/components/json-ld";
import { Questions } from "@/components/questions";
import { Registration } from "@/components/registration";
import { ServiceCards } from "@/components/service-cards";
import { Stage } from "@/components/stage/stage";
import { Testimonials } from "@/components/testimonials";
import { WorkGallery } from "@/components/work-gallery";
import { getPhotos } from "@/lib/photos";
import { faqSchema, pageMetadata, pageSchema, websiteSchema } from "@/lib/seo";
import { localQuestions } from "@/lib/services";

const page = {
  title: "Wiring and RO Installation in Ratanpura and Mau",
  description:
    "MAURYA RO & ELECTRICALS installs home wiring, lighting, plumbing and RO water purifiers in Ratanpura and Mau. Experience since 2009. +91 96549 22408.",
  path: "/",
};
export const metadata: Metadata = pageMetadata(page);

export default async function HomePage() {
  const photos = (await getPhotos("electrical", "lighting", "plumbing", "ro")).slice(0, 6);
  return (
    <>
      <JsonLd data={websiteSchema()} />
      <JsonLd data={pageSchema(page)} />
      <JsonLd data={faqSchema(localQuestions)} />
      <Stage />

      <Panel tone="frost">
        <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[7fr_5fr] lg:items-end">
          <h2 data-reveal="title" className="text-section">Four installations, planned together</h2>
          <p data-reveal="text" className="max-w-[44ch] text-lead">
            A purifier needs water, a drain and a power point. A new kitchen needs all that and good light. One shop can look at the whole wall.
          </p>
        </div>
        <ServiceCards />
      </Panel>

      <Panel tone="stone">
        <div className="grid items-center gap-16 lg:grid-cols-[7fr_5fr] lg:gap-20">
          <OwnerPhoto />
          <div className="max-lg:order-first">
            <h2 data-reveal="title" className="text-section">You speak to the person who runs it</h2>
            <p data-reveal="text" className="mb-10 mt-6 text-lead">
              Ram Bhavan Maurya owns and runs MAURYA RO &amp; ELECTRICALS from Ratanpura Sabzi Mandi on NH 36. Your call or message goes straight there.
            </p>
            <ExperienceCounter />
            <p className="mt-9 font-ui font-semibold"><Link className="link" href="/about">About the business</Link></p>
          </div>
        </div>
        <DateLine />
      </Panel>

      <Panel tone="slate">
        <h2 data-reveal="title" className="max-w-[14ch] text-section">From first message to working switch</h2>
        <Process />
      </Panel>

      <Panel tone="frost">
        <div className="mb-12 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4">
          <h2 data-reveal="title" className="text-section">Our installations</h2>
          {photos.length > 0 && <Link className="link font-ui font-semibold" href="/projects">See every photo</Link>}
        </div>
        <WorkGallery photos={photos} />
      </Panel>

      <Panel tone="mist">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <h2 data-reveal="title" className="text-section">Installation in Mau and Ratanpura</h2>
          <Questions items={localQuestions} />
        </div>
      </Panel>

      <Registration />
      <Testimonials />
      <ContactSection heading="Tell us what you want installed" intro="Ask for a quotation, or send a quick question. You can add photos in WhatsApp." />
    </>
  );
}
