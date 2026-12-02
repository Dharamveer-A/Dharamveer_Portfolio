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
    <footer className="mx-auto mt-10 mb-6 w-full max-w-6xl px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E3E6ED] bg-white/85 px-4 py-2.5 font-mono text-[11px] text-zinc-500 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span>© 2026 {dharamveerData.profile.name}</span>
          <span className="hidden sm:inline text-zinc-300">|</span>
          <span className="hidden sm:inline">
            KPR Institute of Engineering and Technology · B.E. CSE
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="tabular-nums text-zinc-600">
            X: {coords.x} &nbsp; Y: {coords.y}
          </span>
          <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-700">
            {!cursorsEnabled ? "Static" : allBuilt ? "Ready" : "Assembling"}
          </span>
        </div>
      </div>
    </footer>
  );
}
