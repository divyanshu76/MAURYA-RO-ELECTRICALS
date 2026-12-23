import Link from "next/link";
import type { ReactNode } from "react";

const base =
  "group/button inline-flex min-h-13 items-center justify-center gap-3 rounded-full px-6 py-3 font-ui text-base font-semibold transition-[background-color,color,border-color,box-shadow] duration-300 ease-glide [&_svg]:transition-transform [&_svg]:duration-500 [&_svg]:ease-glide hover:[&_svg]:-rotate-12 hover:[&_svg]:scale-110";

export const buttonStyles = {
  blush: `${base} bg-blush text-ink hover:bg-frost`,
  deep: `${base} bg-deep text-frost hover:bg-slate`,
  lineDark: `${base} border border-frost/55 text-frost hover:border-frost hover:bg-frost hover:text-ink`,
  line: `${base} border border-deep/45 text-ink hover:border-deep hover:bg-deep hover:text-frost`,
} as const;

interface ButtonLinkProps {
  href: string;
  variant?: keyof typeof buttonStyles;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({ href, variant = "blush", className = "", children }: ButtonLinkProps) {
  const classes = `${buttonStyles[variant]} ${className}`;
  if (href.startsWith("/")) return <Link href={href} className={classes}>{children}</Link>;
  const external = href.startsWith("http");
  return (
    <a href={href} className={classes} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}
