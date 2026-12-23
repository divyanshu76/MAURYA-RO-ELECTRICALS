"use client";

import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Check, Copy, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion as settings } from "@/lib/motion";
import { business, telHref } from "@/lib/site";
import { buttonStyles } from "./button";

/** Desktop navbar: "Call" opens a small card with the number, to dial or to copy. */
export function CallButton() {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(business.phone.display);
      setCopied(true);
    } catch {
      setCopied(false); // clipboard blocked: the number is still on screen
    }
  }

  return (
    <div ref={root} className="relative max-lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="call-card"
        onClick={() => {
          setCopied(false);
          setOpen(!open);
        }}
        className={`${buttonStyles.blush} min-h-11! px-6! py-2! text-[0.94rem]! hover:bg-mist!`}
      >
        <Phone size={17} aria-hidden /> Call
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id="call-card"
            className="absolute right-0 top-[calc(100%+1.1rem)] w-max origin-top-right rounded-[1.75rem] bg-frost p-3 text-ink shadow-float"
            initial={{ opacity: 0, y: reduced ? 0 : -10, scale: reduced ? 1 : 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : -8, scale: reduced ? 1 : 0.96, transition: { duration: reduced ? 0 : 0.18 } }}
            transition={{ duration: reduced ? 0 : 0.42, ease: settings.ease.css }}
          >
            <a href={telHref} className={`${buttonStyles.deep} w-full whitespace-nowrap text-lg!`}>
              <Phone size={19} aria-hidden /> {business.phone.display}
            </a>
            <button type="button" onClick={copy} className="mt-1.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-full font-ui text-[0.94rem] font-semibold transition-colors duration-300 hover:bg-dew">
              {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
              <span aria-live="polite">{copied ? "Number copied" : "Copy number"}</span>
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
