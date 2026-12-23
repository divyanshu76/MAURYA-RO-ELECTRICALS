"use client";

import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from "framer-motion";
import { Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion as settings } from "@/lib/motion";
import { business, navigation, telHref } from "@/lib/site";
import { quickMessage, whatsappUrl } from "@/lib/whatsapp";
import { buttonStyles } from "./button";
import { CallButton } from "./call-button";

interface Marker {
  x: number;
  width: number;
}

function DesktopLinks({ pathname }: { pathname: string }) {
  const list = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [marker, setMarker] = useState<Marker | null>(null);
  const active = navigation.find(({ href }) => href === pathname)?.href ?? null;
  const target = hovered ?? active;

  useLayoutEffect(() => {
    const measure = () => {
      const link = target ? list.current?.querySelector<HTMLElement>(`a[href="${target}"]`) : null;
      setMarker(link ? { x: link.offsetLeft, width: link.offsetWidth } : null);
    };
    measure();
    void document.fonts.ready.then(measure);
  }, [target]);

  return (
    <ul ref={list} className="relative flex items-center" onPointerLeave={() => setHovered(null)}>
      <AnimatePresence>
        {marker && (
          <m.li
            aria-hidden
            className="absolute inset-y-0 left-0 rounded-full bg-deep"
            initial={{ opacity: 0, x: marker.x, width: marker.width }}
            animate={{ opacity: 1, x: marker.x, width: marker.width }}
            exit={{ opacity: 0 }}
            transition={settings.spring}
          />
        )}
      </AnimatePresence>
      {navigation.map(({ href, label }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            onPointerEnter={() => setHovered(href)}
            onFocus={() => setHovered(href)}
            onBlur={() => setHovered(null)}
            className={`relative block whitespace-nowrap rounded-full px-2.5 py-2.5 font-ui xl:px-4 text-[0.94rem] font-semibold transition-colors duration-200 ${target === href && marker ? "text-frost" : "text-ink"}`}
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  const line = "absolute left-0 h-[2px] rounded-full bg-current transition-[transform,width,opacity] duration-500 ease-glide";
  return (
    <span aria-hidden className="relative block h-4 w-6">
      <span className={`${line} top-0.5 w-6 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
      <span className={`${line} top-3 ${open ? "w-6 -translate-y-[5px] -rotate-45" : "w-4"}`} />
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Everything behind the menu leaves the tab order and the accessibility tree.
    const behind = document.querySelectorAll<HTMLElement>("main, footer, [data-quick-contact]");
    behind.forEach((element) => element.setAttribute("inert", ""));
    document.documentElement.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      behind.forEach((element) => element.removeAttribute("inert"));
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const glide = { duration: reduced ? 0 : 0.6, ease: settings.ease.css };

  return (
    <LazyMotion features={domAnimation}>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 lg:px-6 lg:pt-5">
        <AnimatePresence>
          {open && (
            <m.div
              className="pointer-events-auto fixed inset-0 bg-ink/65 backdrop-blur-md lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={glide}
              onClick={() => setOpen(false)}
            />
          )}
        </AnimatePresence>

        <div
          className={`pointer-events-auto relative mx-auto flex items-center justify-between rounded-full bg-frost text-ink transition-[max-width,padding,box-shadow] duration-700 ease-glide ${
            scrolled ? "max-w-[70rem] py-1.5 pl-5 pr-2.5 shadow-float" : "max-w-[82rem] py-2 pl-6 pr-3.5"
          }`}
        >
          <Link href="/" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-full">
            <Image
              src="/images/logo.png"
              alt={`${business.name}, home page`}
              width={1449}
              height={439}
              loading="eager"
              sizes="(min-width: 1024px) 190px, 160px"
              className="h-12 w-auto lg:h-14"
            />
          </Link>
          <nav aria-label="Main" className="hidden lg:block"><DesktopLinks pathname={pathname} /></nav>
          <CallButton />
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="grid size-12 place-items-center rounded-full bg-deep text-frost lg:hidden"
          >
            <MenuIcon open={open} />
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <m.nav
              id="mobile-menu"
              aria-label="Mobile"
              className="pointer-events-auto absolute inset-x-3 top-[calc(100%+0.5rem)] max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-[2.25rem] bg-frost p-6 text-ink shadow-float lg:hidden"
              initial={reduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0% round 2.25rem)", y: -12 }}
              animate={reduced ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0% round 2.25rem)", y: 0 }}
              exit={reduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0% round 2.25rem)", y: -12 }}
              transition={glide}
            >
              <ul>
                {[{ href: "/", label: "Home" }, ...navigation].map(({ href, label }, index) => (
                  <m.li
                    key={href}
                    initial={reduced ? false : { opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...glide, delay: reduced ? 0 : 0.1 + index * 0.045 }}
                  >
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      aria-current={pathname === href ? "page" : undefined}
                      className="group flex min-h-13 items-center gap-3 font-display text-[2.1rem] leading-none tracking-[-0.02em]"
                    >
                      <span aria-hidden className="h-[3px] w-0 rounded-full bg-slate transition-[width] duration-500 ease-glide group-aria-[current=page]:w-6" />
                      {label}
                    </Link>
                  </m.li>
                ))}
              </ul>
              <m.div
                className="mt-6 grid gap-3"
                initial={reduced ? false : { opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...glide, delay: reduced ? 0 : 0.48 }}
              >
                <a className={buttonStyles.deep} href={whatsappUrl(quickMessage())} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
                <a className={buttonStyles.line} href={telHref}><Phone size={18} aria-hidden /> {business.phone.display}</a>
              </m.div>
            </m.nav>
          )}
        </AnimatePresence>
      </header>
    </LazyMotion>
  );
}
