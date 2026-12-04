"use client";

import React from "react";
import { useSwarm, type SectionId } from "./SwarmContext";

interface CanvasFrameProps {
  id: SectionId;
  label: string;
  dimensions?: string;
  className?: string;
  children: React.ReactNode;
}

export function CanvasFrame({
  id,
  label,
  dimensions,
  className = "",
  children,
}: CanvasFrameProps) {
  const { revealedFrames, activeHighlight } = useSwarm();
  const chromeVisible = revealedFrames[id];
  const isSelected = activeHighlight?.targetId === `${id}-frame`;
  const accent = activeHighlight?.color ?? "#EF4444";

  return (
    <section
      id={id}
      data-swarm-section={id}
      data-cursor-target={`${id}-frame`}
      className={`group/frame relative scroll-mt-24 ${className}`}
    >
      {/* Minimal Frame Header */}
      <div
        className={`mb-2.5 flex items-center justify-between px-1 font-mono text-xs transition-opacity duration-500 ${
          chromeVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <span
          className="inline-flex items-center gap-1.5 font-medium tracking-wide transition-colors"
          style={{ color: isSelected ? accent : "#A1A1AA" }}
        >
          <svg
            className="h-3.5 w-3.5 opacity-80"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4.5 1.5V14.5M11.5 1.5V14.5M1.5 4.5H14.5M1.5 11.5H14.5"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
          {label}
        </span>

        {dimensions && (
          <span className="hidden sm:inline text-[11px] text-zinc-500 transition-colors group-hover/frame:text-red-400">
            {dimensions}
          </span>
        )}
      </div>

      {/* Executive Gray & Red Frosted Glass Artboard */}
      <div
        className={`relative rounded-2xl border transition-all duration-500 ${
          !chromeVisible
            ? "border-transparent bg-transparent shadow-none"
            : isSelected
              ? "bg-zinc-900/60 backdrop-blur-2xl shadow-[0_0_0_2px_rgba(239,68,68,0.28),0_20px_55px_-12px_rgba(0,0,0,0.85)]"
              : "border-white/[0.09] bg-zinc-900/50 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_-15px_rgba(0,0,0,0.75)] group-hover/frame:border-red-500/35"
        }`}
        style={
          chromeVisible && isSelected ? { borderColor: accent } : undefined
        }
      >
        {chromeVisible && (
          <CornerHandles visible={isSelected} color={accent} />
        )}
        {children}
      </div>
    </section>
  );
}

export function CornerHandles({
  visible = false,
  color = "#EF4444",
}: {
  visible?: boolean;
  color?: string;
}) {
  const cls = visible
    ? "opacity-100 scale-100"
    : "opacity-0 scale-75 group-hover/frame:opacity-100 group-hover/frame:scale-100 group-hover/card:opacity-100 group-hover/card:scale-100";

  return (
    <>
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -top-1 -left-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-[#09090B] transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -top-1 -right-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-[#09090B] transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -bottom-1 -left-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-[#09090B] transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -bottom-1 -right-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-[#09090B] transition-all duration-150 ${cls}`}
      />
    </>
  );
}
