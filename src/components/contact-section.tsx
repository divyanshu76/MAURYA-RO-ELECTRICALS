import { AddressCard } from "./address-card";
import { InquiryForm } from "./inquiry-form";
import { Panel, type Tone } from "./panel";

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

export function ContactGrid({ defaultService }: { defaultService?: string }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[7fr_5fr]">
      <InquiryForm defaultService={defaultService} />
      <AddressCard />
    </div>
  );
}
