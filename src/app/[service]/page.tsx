import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ContactButtons } from "@/components/contact-buttons";
import { ContactSection } from "@/components/contact-section";
import { InstallationDiagram } from "@/components/diagrams";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { ServiceCards } from "@/components/service-cards";
import { Tilt } from "@/components/tilt";
import { WorkGallery } from "@/components/work-gallery";
import { getPhotos, type PhotoCategory } from "@/lib/photos";
import { breadcrumbSchema, pageMetadata, serviceSchema } from "@/lib/seo";
import { getService, services, type ServiceSlug } from "@/lib/services";

interface PageProps {
  params: Promise<{ service: string }>;
}

const photoFolders: Record<ServiceSlug, PhotoCategory> = {
  "electrical-installation": "electrical",
  "lighting-installation": "lighting",
  "plumbing-installation": "plumbing",
  "ro-installation": "ro",
};

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ service: slug }));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = getService((await params).service);
  if (!service) return {};
  return pageMetadata({ title: service.metaTitle, description: service.metaDescription, path: `/${service.slug}` });
}

export default async function ServicePage({ params }: PageProps) {
  const service = getService((await params).service);
  if (!service) notFound();
  const photos = (await getPhotos(photoFolders[service.slug])).slice(0, 6);
  const dark = service.tone === "slate";

  return (
    <>
      <JsonLd data={serviceSchema(service)} />
      <JsonLd data={breadcrumbSchema(service.name, `/${service.slug}`)} />

      <PageHero
        tone={service.tone}
        lines={[service.heading.replace(/ in Mau$/, ""), "in Mau"]}
        aside={
          <Tilt max={8}>
            <Image
              src={service.image.src} alt={service.image.alt} width={1000} height={service.image.height} preload
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="h-[42svh] w-full object-contain lg:h-auto"
            />
          </Tilt>
        }
      >
        <p className="mb-9 mt-7 max-w-[46ch] text-lead">{service.intro}</p>
        <ContactButtons dark={dark} service={service.name} />
      </PageHero>

      <Panel tone="frost">
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <h2 data-reveal="title" className="text-section">{service.workHeading}</h2>
          <dl data-reveal="list">
            {service.work.map((item) => (
              <div key={item.title} className="border-t border-slate/35 py-6 first:border-0 first:pt-0">
                <dt className="font-display text-card">{item.title}</dt>
                <dd className="mt-2 max-w-[56ch] text-lead">{item.detail}</dd>
              </div>
            ))}
          </dl>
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

      <Panel tone="frost">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <h2 data-reveal="title" className="text-section">Questions people ask</h2>
          <div data-reveal="list">
            {service.questions.map(({ q, a }) => (
              <details key={q} name="questions" className="group border-t border-slate/35 last:border-b">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-ui text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="relative size-10 shrink-0 rounded-full bg-dew transition-transform duration-500 ease-glide before:absolute before:left-3 before:right-3 before:top-[19px] before:h-0.5 before:rounded before:bg-ink after:absolute after:bottom-3 after:left-[19px] after:top-3 after:w-0.5 after:rounded after:bg-ink group-open:rotate-45 group-open:bg-blush" />
                </summary>
                <p className="max-w-[58ch] pb-7 text-lead">{a}</p>
              </details>
            ))}
          </div>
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
        intro="Fill this in and it opens as a WhatsApp message. Add photos there if you have them."
        defaultService={service.name}
      />
    </>
  );
}
