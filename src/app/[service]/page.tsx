import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ContactButtons } from "@/components/contact-buttons";
import { ContactSection } from "@/components/contact-section";
import { InstallationDiagram } from "@/components/diagrams";
import { GuideTable } from "@/components/guide-table";
import { JsonLd } from "@/components/json-ld";
import { LinkedText } from "@/components/linked-text";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { QuoteButton } from "@/components/quote/quote-button";
import { Questions } from "@/components/questions";
import { ServiceCards } from "@/components/service-cards";
import type { SetName } from "@/components/stage/film";
import { InstallationPlayer } from "@/components/stage/player";
import { WorkGallery } from "@/components/work-gallery";
import { getPhotos, type PhotoCategory } from "@/lib/photos";
import { faqSchema, pageMetadata, pageSchema, serviceSchema } from "@/lib/seo";
import { getService, services, type Service, type ServiceSlug } from "@/lib/services";

interface PageProps {
  params: Promise<{ service: string }>;
}

const photoFolders: Record<ServiceSlug, PhotoCategory> = {
  "electrical-installation": "electrical",
  "lighting-installation": "lighting",
  "plumbing-installation": "plumbing",
  "ro-installation": "ro",
};

const sets: Record<ServiceSlug, SetName> = {
  "electrical-installation": "wiring",
  "lighting-installation": "lighting",
  "plumbing-installation": "plumbing",
  "ro-installation": "ro",
};

const pageInfo = (service: Service) => ({ title: service.metaTitle, description: service.metaDescription, path: `/${service.slug}` });

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ service: slug }));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = getService((await params).service);
  if (!service) return {};
  return pageMetadata(pageInfo(service));
}

export default async function ServicePage({ params }: PageProps) {
  const service = getService((await params).service);
  if (!service) notFound();
  const photos = (await getPhotos(photoFolders[service.slug])).slice(0, 6);
  const dark = service.tone === "slate";

  return (
    <>
      <JsonLd data={serviceSchema(service)} />
      <JsonLd data={faqSchema(service.questions)} />
      <JsonLd data={pageSchema(pageInfo(service))} />

      <PageHero
        tone={service.tone}
        crumb={{ name: service.name, path: `/${service.slug}` }}
        lines={[service.heading.replace(/ in Mau$/, ""), "in Mau"]}
        aside={
          <InstallationPlayer set={sets[service.slug]}>
            <Image
              src={service.image.src} alt={service.image.alt} fill preload
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
            />
          </InstallationPlayer>
        }
      >
        <p className="mb-9 mt-7 max-w-[46ch] text-lead">{service.intro}</p>
        <QuoteButton service={service.name} variant={dark ? "blush" : "deep"} className="mb-3 w-full sm:w-auto" />
        <ContactButtons dark={dark} quiet service={service.name} />
      </PageHero>

      <Panel tone="frost">
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <h2 data-reveal="title" className="text-section">{service.workHeading}</h2>
          {service.workInOrder ? (
            <ol data-reveal="list">
              {service.work.map((item, index) => (
                <li key={item.title} className="grid grid-cols-[3.5rem_1fr] border-t border-slate/35 py-6 first:border-0 first:pt-0">
                  <span aria-hidden className="font-display text-card">{index + 1}</span>
                  <div>
                    <h3 className="font-display text-card font-normal">{item.title}</h3>
                    <p className="mt-2 max-w-[56ch] text-lead"><LinkedText text={item.detail} /></p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <dl data-reveal="list">
              {service.work.map((item) => (
                <div key={item.title} className="border-t border-slate/35 py-6 first:border-0 first:pt-0">
                  <dt className="font-display text-card">{item.title}</dt>
                  <dd className="mt-2 max-w-[56ch] text-lead"><LinkedText text={item.detail} /></dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {service.diagram && (
          <figure className="mt-20 grid items-center gap-10 rounded-[var(--radius-card)] bg-dew p-7 sm:p-12 lg:mt-28 lg:grid-cols-2 lg:gap-16">
            <div className="mx-auto w-full max-w-lg"><InstallationDiagram kind={service.diagram.kind} /></div>
            <figcaption>
              <h2 data-reveal="title" className="text-section">{service.diagram.heading}</h2>
              <p data-reveal="text" className="mt-5 max-w-[44ch] text-lead">{service.diagram.caption}</p>
            </figcaption>
          </figure>
        )}
      </Panel>

      <Panel tone="stone">
        <div className="grid gap-14 lg:grid-cols-[7fr_5fr] lg:gap-20">
          <div>
            <h2 data-reveal="title" className="text-section">{service.whenHeading}</h2>
            <ul data-reveal="cards" className="mt-10 grid gap-4">
              {service.when.map((item) => (
                <li key={item} className="rounded-[1.75rem] bg-frost px-7 py-6 text-lead shadow-card">{item}</li>
              ))}
            </ul>
          </div>
          <div data-reveal="text" className="self-start rounded-[var(--radius-card)] bg-deep p-8 text-frost lg:p-10">
            <h2 className="text-card">Send these on WhatsApp</h2>
            <ul className="mb-8 mt-5 divide-y divide-frost/25">
              {service.send.map((item) => <li key={item} className="py-3">{item}</li>)}
            </ul>
            <ContactButtons dark service={service.name} className="sm:flex-col" />
          </div>
        </div>
      </Panel>

      <Panel tone="dew"><GuideTable guide={service.guide} /></Panel>

      <Panel tone="frost">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <h2 data-reveal="title" className="text-section">Questions people ask</h2>
          <Questions items={service.questions} />
        </div>
      </Panel>

      {photos.length > 0 && (
        <Panel tone="dew">
          <h2 data-reveal="title" className="mb-12 text-section">Installed by us</h2>
          <WorkGallery photos={photos} />
        </Panel>
      )}

      <Panel tone="mist">
        <h2 data-reveal="title" className="mb-12 text-section">Often planned alongside</h2>
        <ServiceCards exclude={service.slug} />
      </Panel>

      <ContactSection
        heading="Ask about your installation"
        intro="Ask for a quotation, or send a quick question. Both open as a WhatsApp message, where you can add photos."
        defaultService={service.name}
      />
    </>
  );
}
