"use client";

import { useState, type MouseEvent, type ReactNode } from "react";

export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  function closeOnNavigation(event: MouseEvent<HTMLDivElement>) {
    if (event.target instanceof HTMLElement && event.target.closest("a")) setOpen(false);
  }

  return (
    <div className="md:hidden">
      <button type="button" aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open}
        aria-controls="mobile-navigation" onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-ink transition hover:border-accent focus-visible:outline-2 focus-visible:outline-accent">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-6 w-6">
          {open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-navigation" onClick={closeOnNavigation}
          className="absolute left-0 right-0 top-full border-b border-white/10 bg-void/95 px-4 py-4 shadow-xl backdrop-blur md:hidden">
          {children}
        </div>
      )}
    </div>
  );
}
