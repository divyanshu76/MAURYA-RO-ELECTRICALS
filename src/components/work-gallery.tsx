import { MessageCircle } from "lucide-react";
import type { Photo } from "@/lib/photos";
import { business } from "@/lib/site";
import { whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink } from "./button";
import { Gallery } from "./gallery";

/** Real job photos only. With none uploaded it says so plainly and offers a useful next step. */
export function WorkGallery({ photos, filterable }: { photos: Photo[]; filterable?: boolean }) {
  if (photos.length > 0) return <Gallery photos={photos} filterable={filterable} />;
  return (
    <div data-reveal="text" className="relative overflow-hidden rounded-[var(--radius-card)] bg-dew px-7 py-14 sm:px-12 lg:px-16 lg:py-20">
      <svg aria-hidden viewBox="0 0 520 420" fill="none" stroke="var(--color-slate)" strokeWidth="1.5" className="absolute -right-10 bottom-0 hidden h-full opacity-45 md:block">
        <rect x="70" y="60" width="190" height="240" rx="34" /><rect x="284" y="60" width="190" height="130" rx="34" />
        <rect x="284" y="214" width="190" height="180" rx="34" /><rect x="70" y="324" width="190" height="120" rx="34" />
      </svg>
      <div className="relative max-w-xl">
        <p className="font-display text-card">No photos here yet, and we would rather say so</p>
        <p className="mb-8 mt-4 text-lead">
          This space is only for photographs of installations we have done. They will appear once they are added. Until then, tell us your plan and ask about similar work.
        </p>
        <ButtonLink href={whatsappUrl(`Hello ${business.name}, I would like to ask about installations like mine. My plan is: `)} variant="deep">
          <MessageCircle size={20} aria-hidden /> Ask about similar work
        </ButtonLink>
      </div>
    </div>
  );
}
