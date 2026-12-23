import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContactButtons } from "../contact-buttons";
import { StageShell } from "./stage-shell";

/** Still render of the opening shot: first paint everywhere, and the final view without 3D. */
function OpeningStill() {
  const common = { alt: "", loading: "eager", fetchPriority: "high" } as const;
  const { props: { srcSet: wide } } = getImageProps({ ...common, sizes: "100vw", src: "/images/stage-wide.webp", width: 1920, height: 1080 });
  const { props: { srcSet: tall, ...rest } } = getImageProps({ ...common, sizes: "100vw", src: "/images/stage-tall.webp", width: 860, height: 1864 });
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={wide} sizes="100vw" />
      <source media="(max-width: 1023px)" srcSet={tall} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt="" comes from getImageProps: decorative */}
      <img {...rest} className="absolute inset-0 h-full w-full object-cover object-top group-data-[live]/stage:invisible" />
    </picture>
  );
}

interface BeatProps {
  light?: boolean;
  still: string;
  children: ReactNode;
}

/**
 * One stop on the camera's path. Wide screens put copy left and 3D right.
 * Phones show the 3D first, then the copy arrives as a solid capsule that slides over it,
 * so text never sits on top of an object.
 */
function Beat({ light = false, still, children }: BeatProps) {
  return (
    <div data-beat className="relative flex flex-col justify-end pb-[14svh] pt-[62svh] lg:min-h-[125svh] lg:justify-center lg:py-0">
      <div className="shell">
        <Image
          src={still}
          alt=""
          width={1000}
          height={1000}
          sizes="(min-width: 1024px) 45vw, 90vw"
          className="absolute inset-x-0 top-[12svh] mx-auto h-[46svh] w-auto object-contain group-data-[live]/stage:invisible lg:left-auto lg:right-[4vw] lg:top-1/2 lg:mx-0 lg:h-auto lg:w-[42vw] lg:-translate-y-1/2"
        />
        <div
          className={`relative rounded-[var(--radius-card)] p-7 shadow-card sm:p-10 lg:max-w-[min(34rem,42%)] lg:p-9 xl:p-12 ${light ? "bg-frost text-ink" : "bg-deep text-frost"}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

const links = "mt-8 flex flex-wrap gap-x-8 gap-y-3 font-ui font-semibold";

export function Stage() {
  return (
    <StageShell>
      <section data-beat className="relative flex min-h-svh flex-col justify-end overflow-hidden pt-[56svh] pb-[calc(var(--radius-panel)*0.4+1.25rem)] text-frost lg:min-h-[max(100svh,40rem)] lg:justify-center lg:pb-14 lg:pt-[var(--header-clear)]">
        <OpeningStill />
        <div className="shell relative">
          <div className="lg:max-w-[52%]">
            <h1 className="text-hero lg:text-[length:min(var(--text-hero),14.5svh)]">
              <span className="rise-line"><span>Wiring and </span></span>
              <span className="rise-line"><span>water, installed </span></span>
              <span className="rise-line"><span>properly.</span></span>
            </h1>
            <div className="settle">
              <p className="mb-7 mt-5 max-w-[36ch] text-lead lg:mb-10 lg:mt-8">
                Home wiring, lighting, plumbing and RO purifiers, installed in Ratanpura and Mau by Ram Bhavan Maurya.
              </p>
              <ContactButtons dark className="max-sm:[&>a:last-child]:hidden" />
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Electrical installation" className="text-frost">
        <Beat still="/images/still-wiring.webp">
          <h2 data-reveal="title" className="text-section">Every circuit starts with a tight connection</h2>
          <p data-reveal="text" className="mt-6 text-lead">
            Loose joints heat up. So the work begins there: the right cable, properly terminated, on a circuit with its own MCB.
          </p>
          <p data-reveal="text" className={links}><Link className="link" href="/electrical-installation">Home wiring installation</Link></p>
        </Beat>
        <Beat still="/images/still-lighting.webp">
          <h2 data-reveal="title" className="text-section">Then you switch on the light</h2>
          <p data-reveal="text" className="mt-6 text-lead">
            Switchboards where your hand expects them, sockets that suit the appliance, and lights placed for the room.
          </p>
          <p data-reveal="text" className={links}><Link className="link" href="/lighting-installation">Lighting installation</Link></p>
        </Beat>
      </section>

      <section aria-label="RO purifier installation" className="bg-mist text-ink transition-colors duration-700 group-data-[live]/stage:bg-transparent">
        <Beat light still="/images/still-ro.webp">
          <h2 data-reveal="title" className="text-section">Water follows its own path</h2>
          <p data-reveal="text" className="mt-6 text-lead">
            A purifier needs a steady inlet, a valve to shut it off and a drain for the reject water. Those lines come first.
          </p>
          <p data-reveal="text" className={links}><Link className="link" href="/plumbing-installation">Plumbing installation</Link></p>
        </Beat>
        <Beat light still="/images/still-ro.webp">
          <h2 data-reveal="title" className="text-section">Through the filters, into your glass</h2>
          <ul data-reveal="list" className="mt-7 divide-y divide-slate/35 text-lead">
            <li className="py-3">Sediment filter holds back sand and rust</li>
            <li className="py-3">Carbon filter takes out chlorine and smell</li>
            <li className="py-3">RO membrane reduces dissolved salts</li>
            <li className="py-3">First water is flushed and every joint checked</li>
          </ul>
          <p data-reveal="text" className={links}><Link className="link" href="/ro-installation">RO purifier installation</Link></p>
        </Beat>
        <div aria-hidden className="h-[var(--radius-panel)]" />
      </section>
    </StageShell>
  );
}
