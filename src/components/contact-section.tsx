import { AddressCard } from "./address-card";
import { InquiryForm } from "./inquiry-form";
import { Panel, type Tone } from "./panel";
import { QuoteButton } from "./quote/quote-button";

interface ContactSectionProps {
  heading: string;
  intro: string;
  defaultService?: string;
  tone?: Tone;
}

export function ContactSection({ heading, intro, defaultService, tone = "frost" }: ContactSectionProps) {
  return (
    <Panel tone={tone} id="inquiry">
      <div className="mb-12 max-w-3xl lg:mb-16">
        <h2 data-reveal="title" className="text-section">{heading}</h2>
        <p data-reveal="text" className="mt-5 max-w-[48ch] text-lead">{intro}</p>
      </div>
      <ContactGrid defaultService={defaultService} />
    </Panel>
  );
}

function ContactGrid({ defaultService }: { defaultService?: string }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[7fr_5fr]">
      <div className="grid gap-6">
        <div className="grid items-end gap-6 rounded-[var(--radius-card)] bg-deep p-7 text-frost shadow-card sm:grid-cols-[1fr_auto] sm:p-10">
          <div>
            <h3 className="font-display text-card font-normal">Want a price for the work?</h3>
            <p className="mt-3 max-w-[44ch]">Describe the work, your budget and a good day to visit. You check the message before it goes to WhatsApp.</p>
          </div>
          <QuoteButton service={defaultService} />
        </div>
        <InquiryForm defaultService={defaultService} />
      </div>
      <AddressCard />
    </div>
  );
}
