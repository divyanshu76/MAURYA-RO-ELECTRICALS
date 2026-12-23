import type { Metadata } from "next";
import Link from "next/link";
import { ContactButtons } from "@/components/contact-buttons";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Page not found | MAURYA RO & ELECTRICALS", robots: { index: false } };

export default function NotFound() {
  return (
    <PageHero tone="slate" lines={["This page is", "not connected"]}>
      <p className="mb-9 mt-7 max-w-[46ch] text-lead">
        The address may be old or mistyped. Go to the <Link className="link" href="/">home page</Link>, or contact us directly.
      </p>
      <ContactButtons dark />
    </PageHero>
  );
}
