import { business } from "@/lib/site";

const entries = [
  { label: "Professional experience", date: `Since ${business.experienceSince}`, dateTime: String(business.experienceSince), text: "When Ram Bhavan Maurya's working experience begins." },
  { label: "Enterprise commenced", date: business.udyam.commenced.display, dateTime: business.udyam.commenced.iso, text: "The official start date of MAURYA RO & ELECTRICALS." },
  { label: "Udyam registered", date: business.udyam.registered.display, dateTime: business.udyam.registered.iso, text: "The date on the Udyam registration certificate." },
];

/** Three separate facts, kept apart so experience is never mistaken for registration. */
export function DateLine() {
  return (
    <dl data-reveal="list" className="mt-16 grid gap-8 border-t border-ink/25 pt-9 md:grid-cols-3 lg:mt-24 lg:gap-12">
      {entries.map((entry) => (
        <div key={entry.label}>
          <dt className="font-ui font-semibold">{entry.label}</dt>
          <dd>
            <time dateTime={entry.dateTime} className="mt-2 block font-display text-card">{entry.date}</time>
            <span className="mt-2 block max-w-[34ch]">{entry.text}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
