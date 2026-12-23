import { MapPin } from "lucide-react";
import { business, hasExactPin, mailHref, mapEmbedUrl, mapLinkUrl, telHref } from "@/lib/site";
import { Hours } from "./hours";

/** Compact map with the address beside it. The marker belongs to the address: no pin is drawn on the map until one is confirmed. */
export function AddressCard() {
  return (
    <div data-reveal="text" className="rounded-[var(--radius-card)] bg-dew p-3 text-ink">
      <iframe
        src={mapEmbedUrl}
        title={hasExactPin ? `Google Map showing ${business.name}` : "Google Map of Ratanpura, Mau"}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="block h-[13.5rem] w-full rounded-[1.4rem] border-0 bg-mist"
      />
      <div className="grid grid-cols-[auto_1fr] gap-4 px-4 pb-4 pt-6">
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-deep text-blush"><MapPin size={21} /></span>
        <div>
          <address className="not-italic">
            <span className="block font-ui text-lg font-semibold leading-snug">{business.address.street}</span>
            {business.address.city}, {business.address.state} {business.address.pin}
          </address>
          {!hasExactPin && <p className="mt-2 text-[0.95rem]">The map shows Ratanpura. Call for directions to the shop.</p>}
          <p className="mt-4 font-ui font-semibold">
            <a className="link" href={mapLinkUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
          </p>
        </div>
      </div>
      <Hours className="border-t border-slate/30 px-4 py-5" />
      <dl className="grid gap-4 border-t border-slate/30 px-4 pb-4 pt-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-[auto_1fr] xl:gap-8">
        <div>
          <dt className="text-[0.95rem]">Phone and WhatsApp</dt>
          <dd className="font-ui font-semibold"><a className="link" href={telHref}>{business.phone.display}</a></dd>
        </div>
        <div>
          <dt className="text-[0.95rem]">Email</dt>
          <dd className="font-ui font-semibold"><a className="link break-all" href={mailHref}>{business.email}</a></dd>
        </div>
      </dl>
    </div>
  );
}
