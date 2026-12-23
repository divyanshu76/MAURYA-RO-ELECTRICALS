import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ContactButtons } from "../contact-buttons";
import { StageShell } from "./stage-shell";

/** Still render of the opening shot: first paint everywhere, and the final view without 3D. */
function OpeningStill() {
  const common = { alt: "", loading: "eager", fetchPriority: "high" } as const;
  const { props: { srcSet: wide } } = getImageProps({ ...common, sizes: "100vw", src: "/images/stage-wide.webp", width: 1920, height: 1080 });
  const { props: { srcSet: tall, ...rest } } = getImageProps({ ...common, sizes: "100vw", src: "/images/stage-tall.webp", width: 860, height: 1864 });
  return (
    <picture>
      <source media="(min-width: 1024px), (min-width: 560px) and (min-aspect-ratio: 13/10)" srcSet={wide} sizes="100vw" />
      <source srcSet={tall} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt="" comes from getImageProps: decorative */}
      <img {...rest} className="absolute inset-0 h-full w-full object-cover object-top group-data-[live]/stage:invisible" />
    </picture>
  );
}

interface ChapterProps {
  light?: boolean;
  still: string;
  title: string;
  text: string;
  /** What the scene is doing, and the chapter position (0 to 1) at which each line lights up. */
  steps: readonly (readonly [number, string])[];
  link: { href: string; label: string };
}

/**
 * One service. The section is taller than the screen and its frame stays pinned, so scrolling
 * plays the installation while the copy stays readable. Wide screens put copy left and 3D right;
 * phones keep the 3D above a solid card, so text never sits on top of an object.
 */
function Chapter({ light = false, still, title, text, steps, link }: ChapterProps) {
  const shorten = "motion-reduce:h-auto group-data-[flat]/stage:h-auto";
  return (
    <section
      aria-label={link.label}
      data-chapter={steps.map(([at]) => at).join(",")}
      data-step="0"
      className={`film-chapter relative h-[270svh] transition-colors duration-700 group-data-[live]/stage:bg-transparent wide:h-[330svh] ${shorten} ${light ? "bg-mist" : "bg-slate"}`}
    >
      <div className="sticky top-0 flex min-h-svh flex-col justify-end pb-24 pt-[52svh] wide:justify-center wide:pb-0 wide:pt-0 max-lg:wide:pb-20 max-lg:wide:pt-20">
        <div className="shell">
          <Image
            src={still}
            alt=""
            width={1000}
            height={1000}
            sizes="(min-width: 1024px) 45vw, 90vw"
            className="absolute inset-x-0 top-[5.5rem] mx-auto h-[42svh] w-auto rounded-[var(--radius-card)] object-contain group-data-[live]/stage:invisible wide:left-auto wide:right-[4vw] wide:top-1/2 wide:mx-0 wide:h-auto wide:w-[42vw] wide:-translate-y-1/2"
          />
          <div className={`relative rounded-[var(--radius-card)] p-6 shadow-card sm:p-9 xl:p-11 wide:max-w-[min(33rem,41%)] max-lg:wide:p-5 ${light ? "bg-frost text-ink" : "bg-deep text-frost"}`}>
            <h2 data-reveal="title" className="text-[length:clamp(1.95rem,1.35rem+2.6vw,4rem)] leading-none tracking-[-0.022em] max-lg:wide:text-[1.7rem]">{title}</h2>
            <p data-reveal="text" className="mt-4 lg:mt-6 lg:text-lead max-lg:wide:mt-2.5 max-lg:wide:text-[0.95rem] max-lg:wide:leading-snug">{text}</p>
            <ol className={`film-steps mt-4 lg:mt-7 max-lg:wide:mt-2.5 ${light ? "film-steps-light" : ""}`}>
              {steps.map(([, step]) => <li key={step}>{step}</li>)}
            </ol>
            <p className="mt-4 font-ui font-semibold lg:mt-7 max-lg:wide:mt-2.5"><Link className="link" href={link.href}>{link.label}</Link></p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Stage() {
  return (
    <StageShell>
      <section className="relative flex min-h-svh flex-col justify-end overflow-hidden pt-[56svh] pb-[calc(var(--radius-panel)*0.4+1.25rem)] text-frost wide:min-h-[max(100svh,40rem)] wide:justify-center wide:pb-14 wide:pt-[var(--header-clear)]">
        <OpeningStill />
        <div className="shell relative">
          <div className="wide:max-w-[52%]">
            <h1 className="text-hero wide:text-[length:min(var(--text-hero),14.5svh)]">
              <span className="rise-line"><span>Wiring and </span></span>
              <span className="rise-line"><span>water, installed </span></span>
              <span className="rise-line"><span>properly.</span></span>
            </h1>
            <div className="settle">
              <p className="mb-7 mt-5 max-w-[36ch] text-lead wide:mb-10 wide:mt-8">
                Home wiring, lighting, plumbing and RO purifiers, installed in Ratanpura and Mau by Ram Bhavan Maurya.
              </p>
              <ContactButtons dark className="max-sm:[&>a:last-child]:hidden" />
            </div>
          </div>
        </div>
      </section>

      <Chapter
        still="/images/still-wiring.webp"
        title="Every circuit starts with a tight connection"
        text="Loose joints heat up. So the work begins there, on a circuit with its own MCB."
        steps={[
          [0, "Cable stripped and brought into the junction box"],
          [0.19, "Each core clamped in its own terminal"],
          [0.4, "Conduit run to the MCB board and switches"],
          [0.62, "Breakers on, then the switch is tested"],
        ]}
        link={{ href: "/electrical-installation", label: "Home wiring installation" }}
      />
      <Chapter
        still="/images/still-lighting.webp"
        title="Then you switch on the light"
        text="Switches where your hand expects them, and lights placed for the room."
        steps={[
          [0, "Holder fixed, bulb matched to it"],
          [0.22, "Bulb seated and screwed home"],
          [0.48, "Switch pressed"],
          [0.68, "Light falls where the room needs it"],
        ]}
        link={{ href: "/lighting-installation", label: "Lighting installation" }}
      />
      <Chapter
        light
        still="/images/still-plumbing.webp"
        title="Water follows the line you give it"
        text="Pipes, valves and taps are joined and tested while every joint is still in view."
        steps={[
          [0, "Supply line, tee and elbows set out"],
          [0.26, "Union, shut-off valve and tap fitted"],
          [0.51, "Valve opened, water in the line"],
          [0.7, "Tap run and joints checked"],
        ]}
        link={{ href: "/plumbing-installation", label: "Plumbing installation" }}
      />
      <Chapter
        light
        still="/images/still-ro.webp"
        title="Through the filters, into your glass"
        text="A purifier needs a sound wall, an inlet with a valve, a drain and its own socket."
        steps={[
          [0, "Purifier fixed level on the wall"],
          [0.27, "Inlet opened: sediment filter, then carbon"],
          [0.5, "Booster pump feeds the RO membrane"],
          [0.72, "Filtered water collects in the tank"],
          [0.84, "First glass drawn after the flush"],
        ]}
        link={{ href: "/ro-installation", label: "RO purifier installation" }}
      />
      <div aria-hidden className="h-[var(--radius-panel)] bg-mist group-data-[live]/stage:bg-transparent" />
    </StageShell>
  );
}
