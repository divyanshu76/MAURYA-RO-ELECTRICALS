/** M formed from the shop sign, crossed by a copper conductor. */
export function BrandMark({ className = "", cut = "var(--color-frost)", draw = false }: { className?: string; cut?: string; draw?: boolean }) {
  const wire = "M2 41C21 38 45 27 62 5";
  return (
    <svg viewBox="0 0 64 44" className={className} aria-hidden>
      <defs>
        <linearGradient id="brand-copper" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#8d5a44" />
          <stop offset=".55" stopColor="#dca083" />
          <stop offset="1" stopColor="#f7cbca" />
        </linearGradient>
      </defs>
      <path d="M8 39V8h10l14 18L46 8h10v31H46V23L32 40 18 23v16z" fill="currentColor" />
      <path d={wire} fill="none" stroke={cut} strokeWidth="8" />
      <path d={wire} fill="none" stroke="url(#brand-copper)" strokeWidth="4" strokeLinecap="round" pathLength={1} {...(draw ? { "data-draw": "bottom 80%" } : {})} />
    </svg>
  );
}
