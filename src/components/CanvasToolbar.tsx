"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";

interface CanvasToolbarProps {
  chromeVisible: boolean;
}

const NAV_LINKS = [
  { href: "#hero", label: "Hero" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "DSA & Stack" },
  { href: "#contact", label: "Contact" },
];

export function CanvasToolbar({ chromeVisible }: CanvasToolbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-3 lg:top-7 z-50 mx-auto w-full max-w-6xl px-3 sm:px-6 lg:pl-10">
      <div
        className={`relative rounded-2xl border px-3 sm:px-4 py-2 transition-all duration-500 ${
          chromeVisible
            ? "border-white/[0.1] bg-zinc-950/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
            : "border-transparent bg-transparent shadow-none"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Brand Block */}
          <div data-drag-slot="navBrand" className="min-w-0">
            <a
              href="#hero"
              data-drag-el="navBrand"
              data-built="false"
              className="flex items-center gap-2.5 min-w-0"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-red-400/35 bg-gradient-to-br from-red-500 to-rose-700 font-mono text-xs font-bold text-white shadow-[0_0_18px_rgba(220,38,38,0.4)]">
                DA
              </div>
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs font-semibold text-zinc-100 truncate">
                  {dharamveerData.profile.name}
                </span>
                <span className="text-[11px] text-zinc-400 truncate">
                  B.E. CSE · AI/ML & Backend
                </span>
              </div>
            </a>
          </div>

          {/* Center Nav Links */}
          <div data-drag-slot="navLinks" className="hidden lg:block">
            <nav
              data-drag-el="navLinks"
              data-built="false"
              aria-label="Portfolio sections"
              className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-zinc-900/65 p-1 backdrop-blur-md"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:bg-red-500/15 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Right Primary CTA + Mobile Toggle */}
          <div data-drag-slot="navActions" className="shrink-0">
            <div
              data-drag-el="navActions"
              data-built="false"
              className="flex items-center gap-2 shrink-0"
            >
              <a
                href="#contact"
                className="inline-flex items-center whitespace-nowrap rounded-xl border border-red-400/35 bg-red-600/90 px-3 py-1.5 text-xs font-semibold text-white shadow-[0_0_18px_rgba(220,38,38,0.3)] backdrop-blur-md transition-colors hover:bg-red-500"
              >
                Get in Touch
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-zinc-900/70 text-zinc-200 hover:border-red-500/40 hover:bg-zinc-800/80"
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

        {/* Mobile & Tablet Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile sections"
            className="mt-2 flex flex-wrap gap-1.5 border-t border-white/10 pt-2 lg:hidden"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-white/[0.08] bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-red-500/45 hover:bg-red-500/15 hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
