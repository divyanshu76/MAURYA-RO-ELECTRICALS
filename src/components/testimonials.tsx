import { business } from "@/lib/site";
import { testimonials } from "@/lib/testimonials";
import { whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink } from "./button";
import { Panel } from "./panel";

export function Testimonials() {
  const review = whatsappUrl(
    `Hello ${business.name}, here is my review.\n\nName: \nPlace: \nInstallation: \nReview: \n\nYou may publish this on your website: Yes / No`,
  );
  const empty = testimonials.length === 0;
  return (
    <Panel tone="blush">
      <div className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-20">
        <h2 data-reveal="title" className="max-w-[17ch] text-title">
          {empty ? "Had something installed by us? Tell the next customer." : "What customers say"}
        </h2>
        <div data-reveal="text">
          <p className="mb-7 max-w-[42ch] text-lead">
            {empty
              ? "Reviews appear here only when a real customer sends one and agrees to publish it. Good or bad, it helps."
              : "Every review here came from a customer who agreed to publish it."}
          </p>
          <ButtonLink href={review} variant="deep">Send a review on WhatsApp</ButtonLink>
        </div>
      </div>
      {!empty && (
        <ul data-reveal="cards" className="mt-16 grid gap-6 md:grid-cols-2">
          {testimonials.map((t) => (
            <li key={`${t.name}-${t.quote}`} className="rounded-[var(--radius-card)] bg-frost p-8 lg:p-10">
              <figure>
                <blockquote className="font-display text-card">“{t.quote}”</blockquote>
                <figcaption className="mt-6"><span className="block font-ui font-semibold">{t.name}, {t.place}</span>{t.service}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
