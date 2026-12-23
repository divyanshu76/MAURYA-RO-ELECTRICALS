"use client";

import { ClipboardList } from "lucide-react";
import { buttonStyles } from "../button";

export const OPEN_QUOTE = "quote:open";

/** Opens the quotation dialog that sits in the root layout. */
export function QuoteButton({ service, variant = "blush", className = "" }: { service?: string; variant?: keyof typeof buttonStyles; className?: string }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_QUOTE, { detail: service }))}
      className={`${buttonStyles[variant]} ${className}`}
    >
      <ClipboardList size={20} aria-hidden /> Request a quotation
    </button>
  );
}
