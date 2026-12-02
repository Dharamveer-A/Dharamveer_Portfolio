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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0E1218]/85 px-4 py-2.5 font-mono text-[11px] text-slate-400 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-slate-300">
            © 2026 {dharamveerData.profile.name}
          </span>
          <span className="hidden sm:inline text-slate-700">|</span>
          <span className="hidden sm:inline">
            KPR Institute of Engineering and Technology · B.E. CSE
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="tabular-nums text-slate-400">
            X: {coords.x} &nbsp; Y: {coords.y}
          </span>
          <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-sky-300">
            {!cursorsEnabled ? "Static" : allBuilt ? "Ready" : "Assembling"}
          </span>
        </div>
      </div>
    </footer>
  );
}
