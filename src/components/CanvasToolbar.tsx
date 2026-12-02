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
  visible: boolean;
  cursorsEnabled: boolean;
  allBuilt: boolean;
  onToggleCursors: () => void;
  onReplayBuild: () => void;
  onInstantFinish: () => void;
  chatOpen: boolean;
  onToggleChat: () => void;
}

const NAV_LINKS = [
  { href: "#hero", label: "Hero" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "DSA & Stack" },
  { href: "#contact", label: "Contact" },
];

export function CanvasToolbar({
  visible,
  cursorsEnabled,
  allBuilt,
  onToggleCursors,
  onReplayBuild,
  onInstantFinish,
}: CanvasToolbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className={`sticky top-3 lg:top-7 z-50 mx-auto w-full max-w-6xl px-3 sm:px-6 lg:pl-10 transition-all duration-500 ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-4 pointer-events-none"
      }`}
    >
      <div className="relative rounded-2xl border border-[#E3E6ED] bg-white/92 px-3 py-2 shadow-[0_8px_28px_rgba(18,20,23,0.06)] backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#121417] text-white shadow-xs">
              <MousePointer2 className="h-4 w-4 -rotate-12" />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-xs font-semibold text-zinc-900 truncate">
                {dharamveerData.profile.name}
              </span>
              <span className="text-[11px] text-zinc-500 truncate">
                Third-Year B.E. CSE · KPRIET
              </span>
            </div>
          </div>

          <nav
            aria-label="Portfolio sections"
            className="hidden lg:flex items-center gap-1 rounded-xl bg-[#F3F4F7] p-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-white hover:text-zinc-950 hover:shadow-xs"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!allBuilt && (
              <button
                type="button"
                onClick={onInstantFinish}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-[#0D99FF] px-2.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-[#0B84DF]"
                title="Instant Finish"
              >
                <CheckCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Instant Finish</span>
              </button>
            )}

            <button
              type="button"
              onClick={onReplayBuild}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              title="Replay animation"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Replay</span>
            </button>

            <button
              type="button"
              onClick={onToggleCursors}
              aria-pressed={cursorsEnabled}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
                cursorsEnabled
                  ? "bg-[#121417] text-white hover:bg-zinc-800"
                  : "border border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
              }`}
              title={cursorsEnabled ? "Turn animations off" : "Turn animations on"}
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
              className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile sections"
            className="mt-2 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-2 lg:hidden"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg bg-[#F3F4F7] px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-[#0D99FF] hover:text-white transition-colors"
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
