"use client";

import React, { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import type { SectionId } from "./SwarmContext";

interface CanvasToolbarProps {
  chromeVisible: boolean;
}

const NAV_LINKS: Array<{ href: string; id: SectionId; label: string }> = [
  { href: "#hero", id: "hero", label: "Home" },
  { href: "#experience", id: "experience", label: "Experience" },
  { href: "#projects", id: "projects", label: "Projects" },
  { href: "#skills", id: "skills", label: "Skills" },
  { href: "#contact", id: "contact", label: "Contact" },
];

export function CanvasToolbar({ chromeVisible }: CanvasToolbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("hero");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const probeY = window.scrollY + 180;
      let current: SectionId = "hero";
      for (const item of NAV_LINKS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= probeY) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        chromeVisible && scrolled
          ? "border-b border-white/[0.09] bg-[#0b0c10]/75 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between gap-5 px-4 py-5 sm:px-6">
        {/* Brand Wordmark */}
        <div data-drag-slot="navBrand" className="min-w-0 shrink-0">
          <a
            href="#hero"
            data-drag-el="navBrand"
            data-built="false"
            className="inline-flex items-center gap-3 min-w-0"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-red-500 to-zinc-800 font-display text-sm font-bold text-white shadow-[0_10px_26px_rgba(220,38,38,0.28)]">
              DA
            </span>
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-white truncate">
              {dharamveerData.profile.name}
            </span>
          </a>
        </div>

        {/* Executive Frosted Glass Navigation Bar */}
        <div data-drag-slot="navLinks" className="hidden lg:block">
          <nav
            data-drag-el="navLinks"
            data-built="false"
            aria-label="Portfolio navigation"
            className="flex items-center gap-1.5 xl:gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.055] px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_12px_36px_rgba(0,0,0,0.4)] backdrop-blur-2xl"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-full px-4 xl:px-5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-white/[0.12] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                      : "text-zinc-300 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right Primary CTA + Mobile Toggle */}
        <div data-drag-slot="navActions" className="shrink-0">
          <div
            data-drag-el="navActions"
            data-built="false"
            className="flex items-center gap-2.5 shrink-0"
          >
            <a
              href="#contact"
              className="hidden sm:inline-flex items-center whitespace-nowrap rounded-full border border-red-400/35 bg-gradient-to-r from-red-600/90 to-rose-700/90 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(220,38,38,0.3)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:from-red-500 hover:to-rose-600"
            >
              Let&apos;s Talk
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-200 backdrop-blur-xl hover:border-red-500/45"
            >
              {mobileMenuOpen ? (
                <X className="h-4.5 w-4.5" />
              ) : (
                <Menu className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="mx-auto max-w-[1160px] px-4 pb-3.5 lg:hidden">
          <nav
            aria-label="Mobile sections"
            className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-zinc-950/90 p-3 backdrop-blur-2xl"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full border border-white/[0.09] bg-white/[0.05] px-4 py-2 text-sm font-medium text-zinc-200 hover:border-red-500/45 hover:bg-red-500/15 hover:text-white transition-colors"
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
