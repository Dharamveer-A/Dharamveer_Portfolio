"use client";

import React from "react";
import {
  CheckCheck,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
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
  return (
    <header
      className={`sticky top-3 lg:top-7 z-50 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:pl-10 transition-all duration-500 ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-4 pointer-events-none"
      }`}
    >
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#E3E6ED] bg-white/92 px-3 py-2 shadow-[0_8px_28px_rgba(18,20,23,0.06)] backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#121417] text-white shadow-xs">
            <MousePointer2 className="h-4 w-4 -rotate-12" />
          </div>
          <div className="hidden sm:flex flex-col leading-tight min-w-0">
            <span className="text-xs font-semibold text-zinc-900 truncate">
              {dharamveerData.profile.name}
            </span>
            <span className="text-[11px] text-zinc-500 truncate">
              B.E. CSE &apos;28 · KPRIET
            </span>
          </div>
        </div>

        <nav
          aria-label="Portfolio sections"
          className="hidden md:flex items-center gap-1 rounded-xl bg-[#F3F4F7] p-1"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-white hover:text-zinc-950 hover:shadow-xs"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {!allBuilt && (
            <button
              type="button"
              onClick={onInstantFinish}
              className="inline-flex items-center gap-1 rounded-xl bg-[#0D99FF] px-2.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-[#0B84DF]"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Instant Finish</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReplayBuild}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
            title="Replay animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Replay</span>
          </button>

          <button
            type="button"
            onClick={onToggleCursors}
            aria-pressed={cursorsEnabled}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
              cursorsEnabled
                ? "bg-[#121417] text-white hover:bg-zinc-800"
                : "border border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            }`}
          >
            {cursorsEnabled ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Animations On</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Animations Off</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
