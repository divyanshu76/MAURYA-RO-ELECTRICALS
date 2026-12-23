import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { services } from "@/lib/services";
import { business, mailHref, mapLinkUrl, telHref } from "@/lib/site";
import { quickMessage, whatsappUrl } from "@/lib/whatsapp";
import { BrandMark } from "./brand";
import { ButtonLink } from "./button";
import { Hours } from "./hours";

const pages = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Work" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy policy" },
];

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  const content = (
    <>
      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1.5px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-glide group-hover:bg-[length:100%_1.5px]">{children}</span>
      <ArrowUpRight size={17} aria-hidden className="-translate-x-2 shrink-0 text-blush opacity-0 transition-[transform,opacity] duration-500 ease-glide group-hover:translate-x-0 group-hover:opacity-100" />
    </>
  );
  const classes = "group inline-flex min-h-11 items-center gap-1.5 break-all";
  if (href.startsWith("/")) return <Link href={href} className={classes}>{content}</Link>;
  return <a href={href} className={classes} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{content}</a>;
}

/** The closing scene: a copper wire runs through the name and ends as a drop on still water. */
export function SiteFooter() {
  const heading = "mb-3 font-ui text-base font-semibold tracking-normal text-blush";
  return (
    <footer className="relative z-[4] -mt-[var(--radius-panel)] overflow-hidden rounded-t-[var(--radius-panel)] bg-deep text-frost shadow-panel">
      <div aria-hidden className="absolute inset-x-[-10%] bottom-[-14rem] h-[34rem] rounded-[50%] bg-slate/45" data-parallax="50" />
      <div aria-hidden className="absolute inset-x-[8%] bottom-[-17rem] h-[30rem] rounded-[50%] bg-slate/60" data-parallax="90" />

      <div className="shell relative pt-[clamp(4.5rem,9vw,8rem)]">
        <div className="grid items-end gap-10 lg:grid-cols-[7fr_5fr]">
          <h2 data-reveal="title" className="max-w-[13ch] text-title">Planning an installation? Start with a message.</h2>
          <div data-reveal="text" className="lg:pb-3">
            <p className="mb-7 max-w-[38ch] text-lead">Send a photo and your location. You will be talking to {business.owner}.</p>
            <ButtonLink href={whatsappUrl(quickMessage())}><MessageCircle size={20} aria-hidden /> Message on WhatsApp</ButtonLink>
          </div>
        </div>

        <div className="mt-20 grid gap-x-10 gap-y-10 border-t border-frost/25 pt-10 sm:grid-cols-2 lg:mt-28 lg:grid-cols-[1.5fr_0.8fr_1.4fr]">
          <nav aria-label="Installation services">
            <h3 className={heading}>Installations</h3>
            <ul data-reveal="list">{services.map((s) => <li key={s.slug}><FooterLink href={`/${s.slug}`}>{s.name}</FooterLink></li>)}</ul>
          </nav>
          <nav aria-label="Pages">
            <h3 className={heading}>Pages</h3>
            <ul data-reveal="list">{pages.map((p) => <li key={p.href}><FooterLink href={p.href}>{p.label}</FooterLink></li>)}</ul>
          </nav>
          <div>
            <h3 className={heading}>Visit or call</h3>
            <address className="py-2 not-italic">
              {business.address.street}<br />{business.address.city}, {business.address.state} {business.address.pin}
            </address>
            <Hours className="py-2" />
            <ul data-reveal="list">
              <li><FooterLink href={telHref}>{business.phone.display}</FooterLink></li>
              <li><FooterLink href={mailHref}>{business.email}</FooterLink></li>
              <li><FooterLink href={mapLinkUrl}>Open in Google Maps</FooterLink></li>
            </ul>
          </div>
        </div>

        <div className="relative mt-16 lg:mt-24">
          <div className="flex items-center gap-4">
            <BrandMark className="h-12 w-auto lg:h-16" cut="var(--color-deep)" draw />
            <p className="font-ui text-lg font-semibold leading-tight">RO &amp; ELECTRICALS</p>
          </div>
          <div className="relative -mx-1 mt-3">
            <svg aria-hidden viewBox="0 0 1200 330" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
              <defs>
                <linearGradient id="footer-copper" x1="0" x2="1">
                  <stop offset="0" stopColor="#8d5a44" /><stop offset=".3" stopColor="#e3a98d" /><stop offset=".55" stopColor="#a8664b" /><stop offset=".8" stopColor="#f0bfa9" /><stop offset="1" stopColor="#c98a6d" />
                </linearGradient>
              </defs>
              <path
                d="M-60 250C90 300 170 60 300 120S430 330 560 236 690 30 830 96s110 210 230 150c60-30 84-70 84-110"
                stroke="url(#footer-copper)" className="[stroke-width:5] lg:[stroke-width:11]" strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} data-draw="bottom bottom"
              />
            </svg>
            <p aria-hidden data-reveal="title" className="relative select-none whitespace-nowrap font-display text-[33vw] leading-[0.86] tracking-[-0.055em] text-frost min-[88rem]:text-[29.2rem]">MAURYA</p>
          </div>
          <svg aria-hidden viewBox="0 0 600 90" className="absolute -bottom-20 right-[-8%] w-[min(30rem,66%)] lg:-bottom-20" fill="none" stroke="var(--color-mist)" strokeWidth="1.5">
            {[0, 1, 2, 3].map((i) => <ellipse key={i} className="drop-ripple motion-reduce:opacity-30" style={{ animationDelay: `${i * -1.25}s` }} cx="300" cy="45" rx="290" ry="40" />)}
          </svg>
        </div>

        <div className="relative mt-28 flex flex-col gap-2 border-t lg:mt-36 border-frost/25 py-7 text-[0.95rem] sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {business.name}</p>
          <p>Udyam registration {business.udyam.number}</p>
        </div>
      </div>
    </footer>
  );
}
