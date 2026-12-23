"use client";

import { MessageCircle, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { telHref } from "@/lib/site";
import { quickMessage, whatsappUrl } from "@/lib/whatsapp";

/** Floating call and WhatsApp capsule for phones. It steps aside at the top of the page, over the form and at the footer. */
export function QuickContact() {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const blocking = new Set<Element>();
    const update = () => setShown(window.scrollY > window.innerHeight * 0.6 && blocking.size === 0);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => (isIntersecting ? blocking.add(target) : blocking.delete(target)));
      update();
    });
    document.querySelectorAll("form, footer").forEach((element) => observer.observe(element));
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [pathname]);

  const item = "flex min-h-13 flex-1 items-center justify-center gap-2.5 rounded-full px-5 font-ui font-semibold";
  return (
    <aside
      data-quick-contact
      aria-label="Quick contact"
      className={`fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex w-[min(21rem,calc(100%-1.5rem))] gap-1.5 rounded-full bg-deep p-1.5 text-frost shadow-float transition-[transform,visibility] duration-700 ease-glide lg:hidden ${shown ? "" : "invisible translate-y-[150%]"}`}
    >
      <a href={telHref} className={item}><Phone size={18} aria-hidden /> Call</a>
      <a href={whatsappUrl(quickMessage())} target="_blank" rel="noopener noreferrer" className={`${item} bg-blush text-ink`}>
        <MessageCircle size={19} aria-hidden /> WhatsApp
      </a>
    </aside>
  );
}
