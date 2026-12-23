import { ExternalLink } from "lucide-react";
import { business } from "@/lib/site";
import { ButtonLink } from "./button";
import { Panel, type Tone } from "./panel";
import { Tilt } from "./tilt";

const rows = [
  ["Enterprise", business.name],
  ["Classification", business.udyam.type],
  ["Commenced", business.udyam.commenced.display],
  ["Udyam registered", business.udyam.registered.display],
] as const;

function Screw({ className }: { className: string }) {
  return (
    <span aria-hidden className={`absolute size-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f1f7f7,#93a5a6_60%,#5d6b6b)] shadow-[inset_0_0_0_1px_rgb(31_40_41/0.35)] ${className}`}>
      <span className="absolute inset-x-[3px] top-1/2 h-[1.5px] -translate-y-1/2 rounded bg-ink/70" />
    </span>
  );
}

/** Registration facts on a brushed metal rating plate, the kind fixed to electrical equipment. */
function RatingPlate() {
  return (
    <Tilt max={5} className="relative">
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-[linear-gradient(115deg,#c3d0d1,#e9f0f0_28%,#b9c8c9_52%,#e2ebeb_76%,#b4c4c5)] p-3 text-ink shadow-card">
        <span aria-hidden className="absolute inset-0 opacity-30 [background:repeating-linear-gradient(90deg,transparent_0_2px,rgb(93_107_107/0.16)_2px_3px)]" />
        <span aria-hidden className="absolute inset-y-0 left-[var(--shine,30%)] w-2/5 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.5),transparent)] transition-[left] duration-500 ease-out" />
        <div className="relative rounded-[calc(var(--radius-card)-0.6rem)] border border-ink/35 px-7 pb-9 pt-12 sm:px-12 sm:pb-12 sm:pt-14">
          <Screw className="left-5 top-5 -rotate-12" />
          <Screw className="right-5 top-5 rotate-45" />
          <Screw className="bottom-5 left-5 rotate-90" />
          <Screw className="bottom-5 right-5 rotate-[20deg]" />
          <p className="font-ui font-semibold">Udyam registration number</p>
          <p className="mt-2 font-ui text-[clamp(1.2rem,0.85rem+1.7vw,2.15rem)] font-bold tracking-[0.01em] [text-shadow:0_1px_0_rgb(255_255_255/0.7)]">
            {business.udyam.number}
          </p>
          <dl className="mt-8 grid gap-x-10 gap-y-5 border-t border-ink/30 pt-7 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[0.95rem]">{label}</dt>
                <dd className="font-ui text-lg font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Tilt>
  );
}

export function Registration({ tone = "mist" }: { tone?: Tone }) {
  return (
    <Panel tone={tone}>
      <div className="grid items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <div>
          <h2 data-reveal="title" className="text-section">Registered, and easy to check</h2>
          <p data-reveal="text" className="mb-8 mt-6 max-w-[44ch] text-lead">
            Udyam is the Government of India&apos;s register of micro, small and medium enterprises. Enter this number on the official portal to see the record.
          </p>
          <ButtonLink href={business.udyam.verifyUrl} variant="deep">
            Verify on the Udyam portal <ExternalLink size={18} aria-hidden />
          </ButtonLink>
        </div>
        <div data-reveal="cards"><RatingPlate /></div>
      </div>
    </Panel>
  );
}
