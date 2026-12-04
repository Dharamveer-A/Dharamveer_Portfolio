"use client";

import React from "react";
import { dharamveerData } from "@/data/portfolio";

interface CanvasStatusBarProps {
  coords: { x: number; y: number };
  cursorsEnabled: boolean;
  allBuilt: boolean;
}

export function CanvasStatusBar({
  coords,
  cursorsEnabled,
  allBuilt,
}: CanvasStatusBarProps) {
  return (
    <footer className="mx-auto mt-10 mb-6 w-full max-w-6xl px-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.09] bg-zinc-900/60 px-4 py-2.5 font-mono text-[11px] text-zinc-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <span className="text-zinc-200">
            © 2026 {dharamveerData.profile.name}
          </span>
          <span className="hidden sm:inline text-zinc-700">|</span>
          <span className="hidden sm:inline">
            KPR Institute of Engineering and Technology · B.E. CSE
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="tabular-nums text-zinc-400">
            X: {coords.x} &nbsp; Y: {coords.y}
          </span>
          <span className="rounded-md border border-red-500/25 bg-red-500/10 px-2 py-0.5 text-red-300">
            {!cursorsEnabled || allBuilt ? "Ready" : "Building"}
          </span>
        </div>
      </div>
    </footer>
  );
}
