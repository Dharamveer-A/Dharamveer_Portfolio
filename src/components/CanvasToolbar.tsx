"use client";

import React, { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";

interface CanvasToolbarProps {
  chromeVisible: boolean;
}

const NAV_LINKS = [
  { href: "#hero", label: "Home" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

export function CanvasToolbar({ chromeVisible }: CanvasToolbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        chromeVisible && scrolled
          ? "border-b border-white/[0.08] bg-[#0b0c10]/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
        {/* Clean Brand Wordmark */}
        <div data-drag-slot="navBrand" className="min-w-0">
          <a
            href="#hero"
            data-drag-el="navBrand"
            data-built="false"
            className="inline-flex items-center gap-2.5 min-w-0"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-red-500 to-zinc-800 font-display text-xs font-bold text-white shadow-[0_8px_24px_rgba(220,38,38,0.25)]">
              DA
            </span>
            <span className="font-display text-sm sm:text-base font-semibold tracking-tight text-white truncate">
              {dharamveerData.profile.name}
            </span>
          </a>
        </div>

        {/* Floating Frosted Glass Nav Pill (exact style inspired by Dharanisri) */}
        <div data-drag-slot="navLinks" className="hidden md:block">
          <nav
            data-drag-el="navLinks"
            data-built="false"
            aria-label="Portfolio navigation"
            className="flex items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.05] px-2 py-1.5 shadow-[0_10px_32px_rgba(0,0,0,0.35)] backdrop-blur-2xl"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.09] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right Primary Link + Mobile Toggle */}
        <div data-drag-slot="navActions" className="shrink-0">
          <div
            data-drag-el="navActions"
            data-built="false"
            className="flex items-center gap-2 shrink-0"
          >
            <a
              href="#contact"
              className="hidden sm:inline-flex items-center whitespace-nowrap rounded-full border border-red-400/35 bg-gradient-to-r from-red-600/90 to-rose-700/90 px-4 py-1.5 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(220,38,38,0.28)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:from-red-500 hover:to-rose-600"
            >
              Let&apos;s Talk
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-200 backdrop-blur-xl hover:border-red-500/45"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="mx-auto max-w-[1120px] px-4 pb-3 md:hidden">
          <nav
            aria-label="Mobile sections"
            className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-zinc-950/90 p-2.5 backdrop-blur-2xl"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-red-500/40 hover:bg-red-500/15 hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
