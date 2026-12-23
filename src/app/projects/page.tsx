import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/panel";
import { PhotoSlots } from "@/components/photo-slots";
import { ServiceCards } from "@/components/service-cards";
import { WorkGallery } from "@/components/work-gallery";
import { getPhotos } from "@/lib/photos";
import { pageMetadata, pageSchema } from "@/lib/seo";

const page = {
  title: "Our Installation Work in Ratanpura and Mau",
  description:
    "Wiring, lighting, plumbing and RO purifier installations by MAURYA RO & ELECTRICALS in Ratanpura and Mau. Only photographs of our own work are shown.",
  path: "/projects",
};
export const metadata: Metadata = pageMetadata(page);

export default async function ProjectsPage() {
  const photos = await getPhotos("electrical", "lighting", "plumbing", "ro", "shop");
  return (
    <>
      <JsonLd data={pageSchema(page, "CollectionPage")} />
      <PageHero tone="mist" crumb={{ name: "Work", path: page.path }} lines={["Our installations"]}>
        <p className="mt-7 max-w-[48ch] text-lead">The gallery is only for photographs of work we have done around Ratanpura and Mau. It never holds stock pictures.</p>
      </PageHero>
      <Panel tone="frost" label="Photographs">
        <WorkGallery photos={photos} filterable />
        <PhotoSlots filled={photos.map((photo) => photo.category)} />
      </Panel>
      <Panel tone="stone">
        <h2 data-reveal="title" className="mb-12 text-section">What we install</h2>
        <ServiceCards />
      </Panel>
    </>
  );
}
