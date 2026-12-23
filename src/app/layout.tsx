import type { Metadata, Viewport } from "next";
import { DM_Sans, Instrument_Serif, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { MotionRoot } from "@/components/motion-root";
import { QuickContact } from "@/components/quick-contact";
import { QuoteDialog } from "@/components/quote/quote-dialog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { localBusinessSchema } from "@/lib/seo";
import { business, siteUrl } from "@/lib/site";
import "./globals.css";

const display = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const ui = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

const verification = process.env.GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: business.name,
  applicationName: business.name,
  formatDetection: { telephone: false },
  ...(verification ? { verification: { google: verification } } : {}),
};

export const viewport: Viewport = { themeColor: "#5d6b6b", colorScheme: "light" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${body.variable} ${ui.variable}`}
    >
      <body>
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-blush px-6 py-3 font-ui font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <SiteFooter />
        <QuickContact />
        <QuoteDialog />
        <MotionRoot />
        <JsonLd data={localBusinessSchema()} />
      </body>
    </html>
  );
}
