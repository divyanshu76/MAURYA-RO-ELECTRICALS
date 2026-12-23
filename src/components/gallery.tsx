"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Photo } from "@/lib/photos";

const labels: Record<Photo["category"], string> = {
  electrical: "Wiring", lighting: "Lighting", plumbing: "Plumbing", ro: "RO purifiers", shop: "Shop",
};
type Filter = "all" | Photo["category"];

/** Masonry that keeps each photograph's own shape, with a lightbox. */
export function Gallery({ photos, filterable = false }: { photos: Photo[]; filterable?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Photo | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const categories = [...new Set(photos.map((photo) => photo.category))];
  const visible = filter === "all" ? photos : photos.filter((photo) => photo.category === filter);

  return (
    <>
      {filterable && categories.length > 1 && (
        <div role="group" aria-label="Filter photos" className="mb-9 flex flex-wrap gap-2">
          {(["all", ...categories] as Filter[]).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className="min-h-12 rounded-full border border-deep/40 px-5 font-ui font-semibold transition-colors duration-300 hover:bg-dew aria-pressed:border-deep aria-pressed:bg-deep aria-pressed:text-frost"
            >
              {value === "all" ? "All photos" : labels[value]}
            </button>
          ))}
        </div>
      )}
      <ul data-reveal="cards" className="gap-5 sm:columns-2 lg:columns-3 lg:gap-6">
        {visible.map((photo) => (
          <li key={photo.src} className="mb-5 break-inside-avoid lg:mb-6">
            <button
              type="button"
              onClick={() => {
                setActive(photo);
                dialog.current?.showModal();
              }}
              className="group block w-full cursor-zoom-in text-left"
            >
              <span className="block overflow-hidden rounded-[var(--radius-card)] bg-dew">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                  className="h-auto w-full transition-transform duration-[1100ms] ease-glide group-hover:scale-[1.06]"
                />
              </span>
              <span aria-hidden className="mt-3 block px-2 font-ui font-semibold">{photo.alt}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label={active?.alt ?? "Photo"}
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        className="lightbox m-auto h-[min(88dvh,58rem)] w-[min(94vw,80rem)] overflow-hidden rounded-[var(--radius-card)] bg-deep text-frost"
      >
        {active && (
          <div className="flex h-full flex-col">
            <div className="relative min-h-0 flex-1">
              <Image key={active.src} src={active.src} alt={active.alt} fill sizes="94vw" className="object-contain" />
            </div>
            <div className="flex items-center justify-between gap-4 py-3 pl-7 pr-3">
              <p className="font-display text-2xl">{active.alt}</p>
              <button type="button" onClick={() => dialog.current?.close()} className="grid size-12 shrink-0 place-items-center rounded-full bg-blush text-ink transition-colors hover:bg-frost">
                <X aria-hidden /><span className="sr-only">Close photo</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
