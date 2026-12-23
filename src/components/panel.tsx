import type { ReactNode } from "react";

const tones = {
  frost: "bg-frost text-ink",
  stone: "bg-stone text-ink",
  dew: "bg-dew text-ink",
  mist: "bg-mist text-ink",
  blush: "bg-blush text-ink",
  slate: "bg-slate text-frost",
  deep: "bg-deep text-frost",
} as const;
export type Tone = keyof typeof tones;

interface PanelProps {
  tone: Tone;
  children: ReactNode;
  id?: string;
  label?: string;
  className?: string;
}

/**
 * The page's basic unit, taken from the palette reference: large rounded capsules,
 * each sliding over the one before. Extra bottom padding is covered by the next panel.
 */
export function Panel({ tone, children, id, label, className = "" }: PanelProps) {
  return (
    <section
      id={id}
      aria-label={label}
      className={`relative z-[3] -mt-[var(--radius-panel)] rounded-t-[var(--radius-panel)] pb-[calc(clamp(5rem,10vw,9rem)+var(--radius-panel))] pt-[clamp(5rem,10vw,9rem)] shadow-panel ${tones[tone]} ${className}`}
    >
      <div className="shell">{children}</div>
    </section>
  );
}
