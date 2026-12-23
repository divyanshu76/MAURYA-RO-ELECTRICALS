import type { PhotoCategory } from "@/lib/photos";

const slots: { category: PhotoCategory; title: string; text: string; shape: string; line: string }[] = [
  { category: "electrical", title: "Wiring", text: "Conduit before plaster, MCB boards and finished switchboards.", shape: "bg-slate text-frost lg:col-span-7", line: "M0 70H90V30H190V95H300" },
  { category: "lighting", title: "Lighting", text: "Rooms and shopfronts with the lights switched on.", shape: "bg-stone lg:col-span-5", line: "M150 0V52M118 88a32 32 0 1 1 64 0" },
  { category: "plumbing", title: "Plumbing", text: "Water lines, valves and taps, before and after tiles.", shape: "bg-mist lg:col-span-5", line: "M0 40H110a20 20 0 0 1 20 20V80a20 20 0 0 0 20 20H300" },
  { category: "ro", title: "RO purifiers", text: "Purifiers on the wall, with the inlet, drain and socket in view.", shape: "bg-dew lg:col-span-7", line: "M90 15h120a18 18 0 0 1 18 18V120H72V33A18 18 0 0 1 90 15M115 40v55M150 40v55M185 40v55" },
];

/** Empty frames for the Work page. A frame goes away once its folder in public/photos has a photograph. */
export function PhotoSlots({ filled }: { filled: PhotoCategory[] }) {
  const empty = slots.filter(({ category }) => !filled.includes(category));
  if (empty.length === 0) return null;
  return (
    <ul data-reveal="cards" aria-label="Photographs still to come" className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
      {empty.map(({ category, title, text, shape, line }) => (
        <li key={category} className={`relative flex min-h-72 flex-col justify-end overflow-hidden rounded-[var(--radius-card)] p-8 ${shape}`}>
          <svg aria-hidden viewBox="0 0 300 130" fill="none" stroke="currentColor" strokeWidth="1.5" className="absolute inset-x-0 top-6 h-32 w-full opacity-50"><path d={line} /></svg>
          <h2 className="text-card">{title}</h2>
          <p className="mt-2 max-w-[36ch]">{text}</p>
          <p className="mt-4 font-ui font-semibold">Photos to come</p>
        </li>
      ))}
    </ul>
  );
}
