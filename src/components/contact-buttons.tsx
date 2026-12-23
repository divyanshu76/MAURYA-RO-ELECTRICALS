import { MessageCircle, Phone } from "lucide-react";
import { business, telHref } from "@/lib/site";
import { quickMessage, whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink } from "./button";

export function ContactButtons({ dark = false, service, className = "" }: { dark?: boolean; service?: string; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap ${className}`}>
      <ButtonLink href={whatsappUrl(quickMessage(service))} variant={dark ? "blush" : "deep"}>
        <MessageCircle size={20} aria-hidden /> Message on WhatsApp
      </ButtonLink>
      <ButtonLink href={telHref} variant={dark ? "lineDark" : "line"}>
        <Phone size={19} aria-hidden /> {business.phone.display}
      </ButtonLink>
    </div>
  );
}
