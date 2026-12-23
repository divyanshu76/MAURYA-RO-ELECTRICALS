import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { ServiceCards } from "@/components/service-cards";
import { WorkGallery } from "@/components/work-gallery";
import { getPhotos } from "@/lib/photos";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Our Installation Work in Mau",
  description:
    "Wiring, lighting, plumbing and RO purifier installations by MAURYA RO & ELECTRICALS in Ratanpura and Mau. Only photographs of our own work are shown.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const photos = await getPhotos("electrical", "lighting", "plumbing", "ro", "shop");
  return (
    <>
      <JsonLd data={breadcrumbSchema("Work", "/projects")} />
      <PageHero tone="mist" lines={["Our installations"]}>
        <p className="mt-7 max-w-[48ch] text-lead">Only photographs of work we have done around Ratanpura and Mau.</p>
      </PageHero>
      <Panel tone="frost" label="Photographs"><WorkGallery photos={photos} filterable /></Panel>
      <Panel tone="stone">
        <h2 data-reveal="title" className="mb-12 text-section">What we install</h2>
        <ServiceCards />
      </Panel>
    </>
  );
}
