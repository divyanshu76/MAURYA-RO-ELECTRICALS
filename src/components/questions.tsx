import type { Question } from "@/lib/services";

/** Question list that opens one answer at a time. The answers are in the HTML, so they can be read without scripts. */
export function Questions({ items }: { items: Question[] }) {
  return (
    <div data-reveal="list">
      {items.map(({ q, a, source }) => (
        <details key={q} name="questions" className="group border-t border-slate/35 last:border-b">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-ui text-lg font-semibold [&::-webkit-details-marker]:hidden">
            <h3 className="tracking-normal">{q}</h3>
            <span aria-hidden className="relative size-10 shrink-0 rounded-full bg-dew transition-transform duration-500 ease-glide before:absolute before:left-3 before:right-3 before:top-[19px] before:h-0.5 before:rounded before:bg-ink after:absolute after:bottom-3 after:left-[19px] after:top-3 after:w-0.5 after:rounded after:bg-ink group-open:rotate-45 group-open:bg-blush" />
          </summary>
          <p className="max-w-[58ch] pb-7 text-lead">{a}</p>
          {source && (
            <p className="-mt-3 pb-7">Source: <a className="link" href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></p>
          )}
        </details>
      ))}
    </div>
  );
}
