"use client";

import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion as settings } from "@/lib/motion";

interface SelectFieldProps {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  /** Id of the error message, when there is one. */
  errorId?: string;
}

const GAP = 10;
/** Room kept for the field label when the list opens upwards. */
const LABEL = 36;

/**
 * Select-only combobox (WAI-ARIA pattern). Focus stays on the button; the highlighted option is
 * announced through aria-activedescendant. A hidden input carries the value for FormData.
 */
export function SelectField({ id, name, label, placeholder, options, value, onChange, errorId }: SelectFieldProps) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState({ above: false, maxHeight: 360 });

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [open]);

  useEffect(() => {
    // Scrolls only the list, never the page.
    const panel = list.current;
    const option = panel?.children[active] as HTMLElement | undefined;
    if (!open || !panel || !option) return;
    if (option.offsetTop < panel.scrollTop) panel.scrollTop = option.offsetTop;
    const bottom = option.offsetTop + option.offsetHeight;
    if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight;
  }, [open, active]);

  function show(index = Math.max(options.indexOf(value), 0)) {
    const box = button.current?.getBoundingClientRect();
    if (box) {
      const header = document.querySelector("header > div:last-of-type")?.getBoundingClientRect().bottom ?? 0;
      const below = window.innerHeight - box.bottom - GAP * 2;
      const above = box.top - header - LABEL - GAP * 2;
      const flip = below < 300 && above > below;
      setPlace({ above: flip, maxHeight: Math.min(360, Math.max(flip ? above : below, 170)) });
    }
    setActive(index);
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (option !== undefined) onChange(option);
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    const last = options.length - 1;
    if (key.length === 1 && key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const text = (now - typed.current.at < 700 ? typed.current.text : "") + key.toLowerCase();
      typed.current = { text, at: now };
      const match = options.findIndex((option) => option.toLowerCase().startsWith(text));
      if (match >= 0) {
        if (open) setActive(match);
        else show(match);
      }
      return;
    }
    if (!open) {
      if (!["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"].includes(key)) return;
      event.preventDefault();
      show(key === "Home" ? 0 : key === "End" ? last : undefined);
      return;
    }
    switch (key) {
      case "ArrowDown": setActive(Math.min(active + 1, last)); break;
      case "ArrowUp": setActive(Math.max(active - 1, 0)); break;
      case "Home": setActive(0); break;
      case "End": setActive(last); break;
      case "Enter":
      case " ": choose(active); break;
      case "Escape": setOpen(false); break;
      case "Tab": choose(active); return;
      default: return;
    }
    event.preventDefault();
  }

  const shift = reduced ? 0 : place.above ? 10 : -10;
  return (
    <LazyMotion features={domAnimation}>
      <div ref={root} className="relative">
        <span id={`${id}-label`} onClick={() => button.current?.focus()} className="font-ui font-semibold">{label}</span>
        <input type="hidden" name={name} value={value} />
        <div className="relative mt-2">
          <button
            ref={button}
            id={id}
            type="button"
            role="combobox"
            data-field={name}
            aria-labelledby={`${id}-label ${id}-value`}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-activedescendant={open ? `${id}-option-${active}` : undefined}
            aria-required
            aria-invalid={errorId ? true : undefined}
            aria-describedby={errorId}
            onClick={() => (open ? setOpen(false) : show())}
            onKeyDown={handleKeyDown}
            className="group flex w-full items-center justify-between gap-3 rounded-[1.25rem] border border-slate bg-frost py-2 pl-5 pr-2 text-left text-base text-ink transition-[border-color,background-color,box-shadow] duration-300 hover:border-ink aria-expanded:border-deep aria-expanded:bg-white aria-expanded:shadow-card aria-invalid:border-2 aria-invalid:border-error"
          >
            <span id={`${id}-value`} className={`truncate ${value ? "" : "text-slate"}`}>{value || placeholder}</span>
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-dew transition-[transform,background-color] duration-500 ease-glide group-hover:bg-mist group-aria-expanded:rotate-180 group-aria-expanded:bg-blush">
              <ChevronDown size={18} />
            </span>
          </button>
          <AnimatePresence>
            {open && (
              <m.div
                className={`absolute inset-x-0 z-30 rounded-[1.5rem] border border-slate/30 bg-white p-2 shadow-float ${place.above ? "bottom-full mb-11 origin-bottom" : "top-full mt-2.5 origin-top"}`}
                initial={{ opacity: 0, y: shift, scaleY: reduced ? 1 : 0.94 }}
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                exit={{ opacity: 0, y: shift, scaleY: reduced ? 1 : 0.96, transition: { duration: reduced ? 0 : 0.18 } }}
                transition={{ duration: reduced ? 0 : 0.38, ease: settings.ease.css }}
              >
                <ul
                  ref={list}
                  id={`${id}-list`}
                  role="listbox"
                  aria-labelledby={`${id}-label`}
                  className="relative overflow-y-auto overscroll-contain"
                  style={{ maxHeight: place.maxHeight }}
                >
                  {options.map((option, index) => (
                    <m.li
                      key={option}
                      id={`${id}-option-${index}`}
                      role="option"
                      aria-selected={option === value}
                      data-active={index === active || undefined}
                      onPointerMove={() => setActive(index)}
                      onPointerDown={(event) => event.preventDefault()}
                      onClick={() => choose(index)}
                      initial={reduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: reduced ? 0 : 0.03 + index * 0.03, ease: settings.ease.css }}
                      className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-2.5 leading-snug transition-colors duration-200 aria-selected:bg-mist aria-selected:font-semibold data-[active]:bg-dew aria-selected:data-[active]:bg-mist aria-selected:data-[active]:shadow-[inset_0_0_0_1.5px_var(--color-slate)]"
                    >
                      {option}
                      {option === value && <Check size={18} aria-hidden className="shrink-0" />}
                    </m.li>
                  ))}
                </ul>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </LazyMotion>
  );
}
