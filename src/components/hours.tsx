import { business } from "@/lib/site";

/** Opening hours. Renders nothing until the owner has confirmed them in `src/lib/site.ts`. */
export function Hours({ className = "" }: { className?: string }) {
  if (!business.hours.confirmed) return null;
  return (
    <dl className={className}>
      {business.hours.lines.map(({ days, time }) => (
        <div key={days} className="flex flex-wrap gap-x-2"><dt>{days}:</dt><dd className="font-ui font-semibold">{time}</dd></div>
      ))}
    </dl>
  );
}
