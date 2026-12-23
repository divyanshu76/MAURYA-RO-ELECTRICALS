import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";
import type { Tone } from "./panel";

const tones: Record<Tone, string> = {
  frost: "bg-frost", stone: "bg-stone", dew: "bg-dew", mist: "bg-mist", blush: "bg-blush",
  slate: "bg-slate text-frost", deep: "bg-deep text-frost",
};

interface PageHeroProps {
  tone: Tone;
  lines: string[];
  /** This page's place in the breadcrumb trail. Left out on the 404 page. */
  crumb?: { name: string; path: string };
  children?: ReactNode;
  aside?: ReactNode;
}

/** Opening of every inner page. Lines rise on load, matching the home page. */
export function PageHero({ tone, lines, crumb, children, aside }: PageHeroProps) {
  return (
    <section className={`relative overflow-hidden pb-[calc(clamp(3rem,6vw,6rem)+var(--radius-panel))] pt-[clamp(8rem,6rem+7vw,13rem)] ${tones[tone]}`}>
      <div className={`shell ${aside ? "grid items-center gap-10 lg:grid-cols-[7fr_5fr] lg:gap-14" : ""}`}>
        <div>
          {crumb && <Breadcrumbs {...crumb} />}
          <h1 className="text-title">
            {lines.map((line) => <span key={line} className="rise-line"><span>{line} </span></span>)}
          </h1>
          <div className="settle">{children}</div>
        </div>
        {aside}
      </div>
    </section>
  );
}
