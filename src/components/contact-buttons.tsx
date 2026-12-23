import { MessageCircle, Phone } from "lucide-react";
import { business, telHref } from "@/lib/site";
import { quickMessage, whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink } from "./button";

interface ContactButtonsProps {
  dark?: boolean;
  /** Outlined WhatsApp button, for places where another button leads. */
  quiet?: boolean;
  service?: string;
  className?: string;
}

export function ContactButtons({ dark = false, quiet = false, service, className = "" }: ContactButtonsProps) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap ${className}`}>
      <ButtonLink href={whatsappUrl(quickMessage(service))} variant={quiet ? (dark ? "lineDark" : "line") : dark ? "blush" : "deep"}>
        <MessageCircle size={20} aria-hidden /> Message on WhatsApp
      </ButtonLink>
      <ButtonLink href={telHref} variant={dark ? "lineDark" : "line"}>
        <Phone size={19} aria-hidden /> {business.phone.display}
      </ButtonLink>
    </div>
  );
}
