"use client";

import React from "react";
import { ArrowUp } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";

export function CanvasStatusBar() {
  return (
    <footer className="border-t border-white/[0.08] bg-black/25 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-zinc-400 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-zinc-200">
            © 2026 {dharamveerData.profile.name}
          </span>
          <span className="hidden sm:inline text-zinc-600">·</span>
          <span className="hidden sm:inline">
            KPR Institute of Engineering and Technology
          </span>
        </div>

        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
            window.history.replaceState(null, "", "#hero");
          }}
          className="ios-chip inline-flex items-center gap-1.5 border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-all hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-white/[0.09] hover:text-white active:scale-[0.97]"
        >
          <span>Back to top</span>
          <ArrowUp className="h-3.5 w-3.5 text-red-400" />
        </a>
      </div>
    </footer>
  );
}
