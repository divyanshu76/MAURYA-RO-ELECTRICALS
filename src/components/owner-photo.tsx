import Image from "next/image";
import { business } from "@/lib/site";

export function OwnerPhoto({ preload = false }: { preload?: boolean }) {
  return (
    <figure className="relative">
      <div data-reveal="image" className="overflow-hidden rounded-[var(--radius-card)] shadow-card">
        <Image
          src="/images/ram-bhavan-maurya.webp"
          alt={`${business.owner}, owner of ${business.name}, with folded arms in a navy shirt`}
          width={1536}
          height={1024}
          preload={preload}
          sizes="(min-width: 1024px) 56vw, 100vw"
          className="aspect-[4/5] w-full object-cover object-[46%_50%] sm:aspect-[5/4]"
        />
      </div>
      <figcaption className="relative z-10 mx-4 -mt-12 rounded-[1.75rem] bg-frost px-6 py-5 text-ink shadow-card sm:absolute sm:-bottom-8 sm:right-8 sm:mx-0 sm:mt-0 sm:px-8">
        <span className="block font-display text-[1.9rem] leading-none">{business.owner}</span>
        <span className="mt-2 block text-[0.95rem]">Owner, {business.name}</span>
      </figcaption>
    </figure>
  );
}
