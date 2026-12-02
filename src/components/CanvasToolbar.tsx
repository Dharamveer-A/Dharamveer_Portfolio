"use client";

import React, { useState } from "react";
import {
  CheckCheck,
  Menu,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { dharamveerData } from "@/data/portfolio";

interface CanvasToolbarProps {
  chromeVisible: boolean;
  cursorsEnabled: boolean;
  allBuilt: boolean;
  onToggleCursors: () => void;
  onReplayBuild: () => void;
  onInstantFinish: () => void;
}

const NAV_LINKS = [
  { href: "#hero", label: "Hero" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "DSA & Stack" },
  { href: "#contact", label: "Contact" },
];

export function CanvasToolbar({
  chromeVisible,
  cursorsEnabled,
  allBuilt,
  onToggleCursors,
  onReplayBuild,
  onInstantFinish,
}: CanvasToolbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-3 lg:top-7 z-50 mx-auto w-full max-w-6xl px-3 sm:px-6 lg:pl-10">
      <div
        className={`relative rounded-2xl border px-3 py-2 transition-all duration-500 ${
          chromeVisible
            ? "border-white/[0.1] bg-[#0F141D]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-xl"
            : "border-transparent bg-transparent shadow-none"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Brand Block (dragged in by cursor) */}
          <div data-drag-slot="navBrand" className="min-w-0">
            <div
              data-drag-el="navBrand"
              data-built="false"
              className="flex items-center gap-2.5 min-w-0"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.35)]">
                <MousePointer2 className="h-4 w-4 -rotate-12" />
              </div>
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs font-semibold text-slate-100 truncate">
                  {dharamveerData.profile.name}
                </span>
                <span className="text-[11px] text-slate-400 truncate">
                  Third-Year B.E. CSE · KPRIET
                </span>
              </div>
            </div>
          </div>

          {/* Center Nav Links (dragged in by cursor on lg+) */}
          <div data-drag-slot="navLinks" className="hidden lg:block">
            <nav
              data-drag-el="navLinks"
              data-built="false"
              aria-label="Portfolio sections"
              className="flex items-center gap-1 rounded-xl border border-white/[0.06] bg-white/[0.04] p-1"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-slate-300 transition-all hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Right Toolbar Actions (dragged in by cursor) */}
          <div data-drag-slot="navActions" className="shrink-0">
            <div
              data-drag-el="navActions"
              data-built="false"
              className="flex items-center gap-1.5 sm:gap-2 shrink-0"
            >
              {!allBuilt && (
                <button
                  type="button"
                  onClick={onInstantFinish}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-sky-400 px-2.5 py-1.5 text-xs font-semibold text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.4)] hover:bg-sky-300"
                  title="Instant Finish"
                >
                  <CheckCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">Instant Finish</span>
                </button>
              )}

              <button
                type="button"
                onClick={onReplayBuild}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:bg-white/10 hover:text-white"
                title="Replay animation"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Replay</span>
              </button>

              <button
                type="button"
                onClick={onToggleCursors}
                aria-pressed={cursorsEnabled}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all ${
                  cursorsEnabled
                    ? "bg-white text-slate-950 hover:bg-slate-200"
                    : "border border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/10"
                }`}
                title={
                  cursorsEnabled ? "Turn animations off" : "Turn animations on"
                }
              >
                {cursorsEnabled ? (
                  <>
                    <Pause className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">Animations On</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">Animations Off</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-200 hover:bg-white/10"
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
                className="rounded-lg border border-white/[0.06] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:bg-sky-400/15 hover:text-sky-300 transition-colors"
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
