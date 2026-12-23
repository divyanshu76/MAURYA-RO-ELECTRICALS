"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { OPEN_QUOTE } from "./quote-button";

// The form is downloaded the first time somebody opens it.
const QuoteForm = dynamic(() => import("./quote-form"), {
  ssr: false,
  loading: () => <p role="status" className="p-10 text-lead">Opening the form</p>,
});

/** Native modal dialog: focus trap, Escape and focus return come from the browser. Answers stay until the page is left. */
export function QuoteDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [request, setRequest] = useState<{ service?: string; id: number } | null>(null);

  useEffect(() => {
    const open = (event: Event) => {
      const service = (event as CustomEvent<string | undefined>).detail;
      setRequest((last) => ({ service, id: (last?.id ?? 0) + 1 }));
      if (!dialog.current?.open) dialog.current?.showModal();
      document.documentElement.style.overflow = "hidden";
    };
    window.addEventListener(OPEN_QUOTE, open);
    return () => {
      window.removeEventListener(OPEN_QUOTE, open);
      document.documentElement.style.overflow = "";
    };
  }, []);

  const close = () => dialog.current?.close();
  return (
    <dialog
      ref={dialog}
      aria-labelledby="quote-title"
      onClose={() => (document.documentElement.style.overflow = "")}
      onPointerDown={(event) => event.target === event.currentTarget && close()}
      className="quote-dialog fixed inset-x-0 bottom-0 top-auto m-0 mx-auto max-h-[94dvh] w-full max-w-none overflow-hidden rounded-t-[2.25rem] bg-frost p-0 text-ink shadow-float sm:inset-0 sm:m-auto sm:w-[min(94vw,68rem)] sm:rounded-[var(--radius-card)]"
    >
      {request && <QuoteForm request={request} onClose={close} />}
    </dialog>
  );
}
