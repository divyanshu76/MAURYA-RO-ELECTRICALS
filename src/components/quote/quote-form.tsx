"use client";

import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check, CircleCheck, MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion as settings } from "@/lib/motion";
import {
  budgets, contactTimes, emptyQuote, quoteLines, quoteMessage, quoteSteps, todayInIndia, validateQuote, type Quote, type QuoteErrors,
} from "@/lib/quote";
import { serviceNames } from "@/lib/services";
import { whatsappUrl } from "@/lib/whatsapp";
import { buttonStyles } from "../button";

const stepNames = ["The work", "You and the visit", "Check and send"];
const REVIEW = quoteSteps.length;

const inputStyle =
  "mt-2 block w-full rounded-[1.25rem] border border-slate bg-white px-5 py-3.5 text-base text-ink transition-[border-color] duration-300 placeholder:text-slate hover:border-ink aria-invalid:border-2 aria-invalid:border-error";
const chipStyle =
  "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border border-slate bg-white px-5 py-2.5 leading-snug transition-[background-color,border-color,color] duration-300 hover:border-ink has-checked:border-deep has-checked:bg-deep has-checked:text-frost has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink";

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? <p id={id} className="mt-1.5 text-[0.95rem] font-medium text-error">{text}</p> : null;
}

interface ChoicesProps {
  legend: string;
  hint?: string;
  name: keyof Quote;
  type: "checkbox" | "radio";
  options: readonly string[];
  selected: readonly string[];
  error?: string;
  onToggle: (option: string) => void;
}

function Choices({ legend, hint, name, type, options, selected, error, onToggle }: ChoicesProps) {
  const id = `quote-${name}`;
  return (
    <fieldset aria-describedby={[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}>
      <legend className="font-ui font-semibold">{legend}</legend>
      {hint && <p id={`${id}-hint`} className="mt-0.5 text-[0.95rem]">{hint}</p>}
      <div className="mt-3 flex flex-wrap gap-2.5">
        {options.map((option) => (
          <label key={option} className={chipStyle}>
            <input type={type} name={name} value={option} checked={selected.includes(option)} onChange={() => onToggle(option)} className="sr-only" />
            {selected.includes(option) && <Check size={17} aria-hidden className="shrink-0" />}
            {option}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`} text={error} />
    </fieldset>
  );
}

interface QuoteFormProps {
  /** A new id means the dialog was opened again, perhaps from another service. */
  request: { service?: string; id: number };
  onClose: () => void;
}

export default function QuoteForm({ request, onClose }: QuoteFormProps) {
  const reduced = useReducedMotion();
  const body = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const [seen, setSeen] = useState(0);
  const [quote, setQuote] = useState<Quote>(emptyQuote);
  const [step, setStep] = useState(0);
  const [forward, setForward] = useState(true);
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [opened, setOpened] = useState(false);

  if (seen !== request.id) {
    setSeen(request.id);
    setOpened(false);
    const { service } = request;
    if (service && !quote.services.includes(service)) {
      setQuote({ ...quote, services: [...quote.services, service] });
      setStep(0);
    }
  }

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    if (body.current) body.current.scrollTop = 0;
  }, [step]);

  function update(changes: Partial<Quote>) {
    const next = { ...quote, ...changes };
    setQuote(next);
    setOpened(false);
    // A shown error clears as soon as its field is right; new errors wait for the button.
    const found = validateQuote(next, serviceNames);
    setErrors((shown) => Object.fromEntries(Object.keys(shown).flatMap((key) => {
      const text = found[key as keyof Quote];
      return text ? [[key, text]] : [];
    })));
  }

  function go(next: number) {
    setForward(next > step);
    setStep(next);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < REVIEW) {
      const found = validateQuote(quote, serviceNames);
      const wrong = quoteSteps[step]?.filter((key) => found[key]) ?? [];
      setErrors(Object.fromEntries(wrong.map((key) => [key, found[key]])));
      if (wrong[0]) event.currentTarget.querySelector<HTMLElement>(`[name="${wrong[0]}"]`)?.focus();
      else go(step + 1);
      return;
    }
    if (trap.current?.value) return; // only an automatic form filler sees this field
    window.open(whatsappUrl(quoteMessage(quote)), "_blank", "noopener,noreferrer");
    setOpened(true);
    body.current?.scrollTo({ top: 0 });
  }

  const text = (key: "work" | "name" | "phone" | "location" | "date", required = true) => ({
    id: `quote-${key}`,
    name: key,
    value: quote[key],
    required,
    onChange: (event: { target: { value: string } }) => update({ [key]: event.target.value }),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `quote-${key}-error` : undefined,
    className: inputStyle,
  });
  const field = (key: "work" | "name" | "phone" | "location" | "date", label: string, control: ReactNode) => (
    <div>
      <label htmlFor={`quote-${key}`} className="font-ui font-semibold">{label}</label>
      {control}
      <FieldError id={`quote-${key}-error`} text={errors[key]} />
    </div>
  );

  const shift = reduced ? 0 : forward ? 44 : -44;
  const panels = [
    <div key="work" className="grid gap-8">
      <Choices
        legend="Required installation" hint="Choose more than one if you need multiple services." name="services" type="checkbox"
        options={serviceNames} selected={quote.services} error={errors.services}
        onToggle={(s) => update({ services: serviceNames.filter((n) => (n === s) !== quote.services.includes(n)) })}
      />
      {field("work", "Describe the work", <textarea {...text("work")} rows={4} maxLength={800} placeholder="For example: new house, 3 rooms, kitchen and one bathroom" />)}
      <Choices
        legend="Approximate budget (optional)" hint="Your own estimate. It is not a price from us." name="budget" type="radio"
        options={budgets} selected={[quote.budget]} error={errors.budget} onToggle={(budget) => update({ budget })}
      />
    </div>,
    <div key="visit" className="grid gap-7">
      <div className="grid gap-7 sm:grid-cols-2">
        {field("name", "Full name", <input {...text("name")} type="text" autoComplete="name" maxLength={80} />)}
        {field("phone", "Mobile number", <input {...text("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} />)}
      </div>
      {field("location", "Location", <input {...text("location")} type="text" autoComplete="street-address" maxLength={160} placeholder="Village, mohalla or landmark" />)}
      <div className="grid gap-7 sm:grid-cols-[5fr_7fr]">
        {field("date", "Preferred visit date (optional)", <input {...text("date", false)} type="date" min={todayInIndia()} />)}
        <Choices
          legend="Best time to contact you" name="time" type="radio"
          options={contactTimes} selected={[quote.time]} error={errors.time} onToggle={(time) => update({ time })}
        />
      </div>
    </div>,
    <div key="review">
      <div role="status">
        {opened && (
          <p className="mb-5 flex items-start gap-2.5 rounded-[1.25rem] bg-dew p-5">
            <CircleCheck size={20} aria-hidden className="mt-0.5 shrink-0 text-slate" />
            <span>
              Your request is ready in WhatsApp. Press send there to ask for the quotation. If WhatsApp did not open,{" "}
              <a className="link font-semibold" href={whatsappUrl(quoteMessage(quote))} target="_blank" rel="noopener noreferrer">open it here</a>.
            </span>
          </p>
        )}
      </div>
      <dl className="divide-y divide-slate/30 rounded-[1.75rem] bg-white px-6 py-2">
        {quoteLines(quote).map(([label, value]) => (
          <div key={label} className="grid gap-x-6 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="text-[0.95rem]">{label}</dt>
            <dd className="font-ui font-semibold [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 max-w-[60ch]">
        The button opens WhatsApp with these details filled in. Nothing is sent until you press send there. You can add photos of the place in the same chat.
      </p>
    </div>,
  ];

  return (
    <LazyMotion features={domAnimation}>
      <div className="grid max-h-[94dvh] grid-rows-[auto_minmax(0,1fr)] sm:max-h-[min(90dvh,48rem)] lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-1">
        <div className="relative bg-deep px-6 pb-5 pt-6 text-frost sm:px-10 lg:flex lg:flex-col lg:py-10">
          <p id="quote-title" className="pr-14 font-display text-card">Request a quotation</p>
          <p className="mt-3 max-w-[34ch] max-lg:hidden">Tell us about the work, then check the message before you send it.</p>
          <ol className="mt-7 flex gap-2 lg:mt-auto lg:grid lg:gap-1 lg:pt-10">
            {stepNames.map((name, index) => (
              <li key={name} aria-current={index === step ? "step" : undefined} className="flex-1 lg:flex lg:min-h-11 lg:items-center lg:gap-4">
                <span aria-hidden className={`block h-1.5 rounded-full transition-[background-color,width] duration-700 ease-glide lg:h-2 ${index <= step ? "bg-blush" : "bg-frost/30"} ${index === step ? "lg:w-8" : "lg:w-2"}`} />
                <span className={`max-lg:sr-only ${index === step ? "font-ui font-semibold" : ""}`}>{name}</span>
              </li>
            ))}
          </ol>
        </div>

        <form ref={body} noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col overflow-y-auto overscroll-contain lg:h-[min(90dvh,48rem)]">
          <div className="grow px-6 pb-8 pt-7 sm:px-10 lg:pt-10">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={step}
                initial={{ opacity: 0, x: shift }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -shift, transition: { duration: reduced ? 0 : 0.16 } }}
                transition={{ duration: reduced ? 0 : 0.5, ease: settings.ease.css }}
              >
                <h2 ref={heading} tabIndex={-1} className="mb-6 text-card outline-none lg:pr-14">
                  {stepNames[step]}<span className="sr-only">, step {step + 1} of {stepNames.length}</span>
                </h2>
                {panels[step]}
              </m.div>
            </AnimatePresence>
            <input ref={trap} type="text" name="fax_ext" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
          </div>
          <div className="sticky bottom-0 flex items-center gap-3 border-t border-slate/25 bg-frost px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-10">
            {step > 0 && (
              <button type="button" onClick={() => go(step - 1)} className={`${buttonStyles.line} max-sm:px-4!`}>
                <ArrowLeft size={19} aria-hidden /> Back
              </button>
            )}
            <button type="submit" className={`${buttonStyles.deep} grow sm:ml-auto sm:grow-0`}>
              {step === REVIEW ? <><MessageCircle size={20} aria-hidden /> Open in WhatsApp</> : step === 0 ? "Next: you and the visit" : "Next: check and send"}
            </button>
          </div>
        </form>

        <button type="button" onClick={onClose} className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-blush text-ink transition-colors hover:bg-mist lg:right-6 lg:top-6">
          <X size={21} aria-hidden /><span className="sr-only">Close quotation form</span>
        </button>
      </div>
    </LazyMotion>
  );
}
