"use client";

import { CircleCheck, MessageCircle } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { serviceNames } from "@/lib/services";
import { inquiryMessage, validateInquiry, whatsappUrl, type Inquiry, type InquiryErrors } from "@/lib/whatsapp";
import { buttonStyles } from "./button";
import { SelectField } from "./select-field";

const options = [...serviceNames, "More than one of these"];
const order: (keyof Inquiry)[] = ["name", "service", "location", "requirement"];

function readForm(form: HTMLFormElement): Inquiry {
  const data = new FormData(form);
  const read = (key: keyof Inquiry) => String(data.get(key) ?? "").trim();
  return { name: read("name"), service: read("service"), location: read("location"), requirement: read("requirement") };
}

export function InquiryForm({ defaultService = "" }: { defaultService?: string }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [sentUrl, setSentUrl] = useState("");
  const [service, setService] = useState(defaultService);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const inquiry = readForm(event.currentTarget);
    const found = validateInquiry(inquiry, options);
    setErrors(found);
    setAttempted(true);
    const first = order.find((key) => found[key]);
    if (first) {
      setSentUrl("");
      event.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"], [name="${first}"]:not([type="hidden"])`)?.focus();
      return;
    }
    const url = whatsappUrl(inquiryMessage(inquiry));
    setSentUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleChange(changes?: Partial<Inquiry>) {
    setSentUrl("");
    if (attempted && form.current) setErrors(validateInquiry({ ...readForm(form.current), ...changes }, options));
  }

  function handleService(value: string) {
    setService(value);
    handleChange({ service: value });
  }

  const field = (name: keyof Inquiry) => ({
    id: `${id}-${name}`,
    name,
    required: true,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    className:
      "mt-2 block w-full rounded-[1.25rem] border border-slate bg-frost px-5 py-3.5 text-base text-ink transition-[border-color,background-color] duration-300 placeholder:text-slate hover:border-ink focus:bg-white aria-invalid:border-2 aria-invalid:border-error",
  });
  const label = (name: keyof Inquiry, text: string) => (
    <label htmlFor={`${id}-${name}`} className="font-ui font-semibold">{text}</label>
  );
  const error = (name: keyof Inquiry) =>
    errors[name] && (
      <p id={`${id}-${name}-error`} className="mt-1.5 text-[0.95rem] font-medium text-error">{errors[name]}</p>
    );

  return (
    <form ref={form} noValidate onSubmit={handleSubmit} onChange={() => handleChange()} className="grid gap-6 rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:grid-cols-2 sm:p-10">
      <h3 className="font-display text-card font-normal sm:col-span-2">Just have a question?</h3>
      <div>
        {label("name", "Your name")}
        <input {...field("name")} type="text" autoComplete="name" maxLength={80} />
        {error("name")}
      </div>
      <div>
        <SelectField
          id={`${id}-service`}
          name="service"
          label="Required installation"
          placeholder="Choose an installation"
          options={options}
          value={service}
          onChange={handleService}
          errorId={errors.service && `${id}-service-error`}
        />
        {error("service")}
      </div>
      <div className="sm:col-span-2">
        {label("location", "Location")}
        <input {...field("location")} type="text" autoComplete="street-address" maxLength={160} placeholder="Village, mohalla or landmark" />
        {error("location")}
      </div>
      <div className="sm:col-span-2">
        {label("requirement", "Describe the work")}
        <textarea {...field("requirement")} rows={4} maxLength={800} />
        {error("requirement")}
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className={`${buttonStyles.deep} w-full sm:w-auto`}>
          <MessageCircle size={20} aria-hidden /> Continue in WhatsApp
        </button>
        <p className="mt-3 text-[0.95rem]">
          This opens WhatsApp with your details filled in. Nothing is sent until you press send there.
        </p>
        <div role="status">
          {sentUrl && (
            <p className="mt-4 flex items-start gap-2.5 rounded-[1.25rem] bg-dew p-5">
              <CircleCheck size={20} aria-hidden className="mt-0.5 shrink-0 text-slate" />
              <span>
                Your message is ready. If WhatsApp did not open,{" "}
                <a className="link font-semibold" href={sentUrl} target="_blank" rel="noopener noreferrer">open it here</a>.
              </span>
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
