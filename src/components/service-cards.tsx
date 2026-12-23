import Image from "next/image";
import Link from "next/link";
import { services, type Service } from "@/lib/services";
import { Tilt } from "./tilt";

const tones: Record<Service["tone"], string> = {
  slate: "bg-slate text-frost",
  stone: "bg-stone text-ink",
  dew: "bg-dew text-ink",
  mist: "bg-mist text-ink",
};
/** Wide and narrow cards alternate, so the four services read as a composed set. */
const spans = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

export function ServiceCards({ exclude }: { exclude?: string }) {
  const visible = services.filter((service) => service.slug !== exclude);
  const even = visible.length === 3;
  return (
    <ul data-reveal="cards" className="grid gap-5 lg:grid-cols-12 lg:gap-6">
      {visible.map((service, index) => {
        const wide = !even && spans[index] === "lg:col-span-7";
        return (
          <li key={service.slug} className={even ? "lg:col-span-4" : spans[index]}>
            <Tilt className="h-full">
              <Link
                href={`/${service.slug}`}
                className={`group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] shadow-card transition-shadow duration-500 hover:shadow-float ${tones[service.tone]} ${
                  wide ? "lg:min-h-[27rem] lg:flex-row-reverse lg:items-end" : "lg:min-h-[27rem]"
                }`}
              >
                <span className={`relative block h-64 shrink-0 ${wide ? "lg:h-full lg:w-[54%]" : even ? "" : "lg:h-72"}`}>
                  <Image
                    src={service.image.src}
                    alt={service.image.alt}
                    fill
                    sizes="(min-width: 1024px) 32vw, 90vw"
                    className="object-contain p-5 transition-transform duration-[900ms] ease-glide [transform:translateZ(40px)] group-hover:scale-[1.07] group-hover:-rotate-2"
                  />
                </span>
                <span className="mt-auto block p-7 pt-2 sm:p-9 sm:pt-2 lg:flex-1">
                  <span className="block text-balance font-display text-card">{service.name}</span>
                  <span className="mt-3 block max-w-[40ch]">{service.summary}</span>
                  <span className="mt-6 inline-block font-ui font-semibold">
                    <span className="link">See what is included</span>
                  </span>
                </span>
              </Link>
            </Tilt>
          </li>
        );
      })}
    </ul>
  );
}
