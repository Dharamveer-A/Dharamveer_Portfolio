"use client";

import React from "react";
import { useSwarm, type PieceId, type SectionId } from "./SwarmContext";

interface CanvasFrameProps {
  id: SectionId;
  framePiece: PieceId;
  label: string;
  dimensions?: string;
  className?: string;
  children: React.ReactNode;
}

export function CanvasFrame({
  id,
  framePiece,
  label,
  dimensions,
  className = "",
  children,
}: CanvasFrameProps) {
  const { pieces, activeHighlight } = useSwarm();
  const chromeVisible = pieces[framePiece] === "landed";
  const isSelected = activeHighlight?.targetId === `${id}-frame`;
  const accent = activeHighlight?.color ?? "#38BDF8";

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
          style={{ color: isSelected ? accent : "#94A3B8" }}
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
          <span className="hidden sm:inline text-[11px] text-slate-500 transition-colors group-hover/frame:text-sky-400">
            {dimensions}
          </span>
        )}
      </div>

      {/* Dark Glass Artboard */}
      <div
        className={`relative rounded-2xl border transition-all duration-500 ${
          !chromeVisible
            ? "border-transparent bg-transparent shadow-none"
            : isSelected
              ? "bg-[#0E1218]/90 backdrop-blur-md shadow-[0_0_0_2px_rgba(56,189,248,0.28),0_20px_50px_-12px_rgba(0,0,0,0.75)]"
              : "border-white/[0.08] bg-[#0E1218]/90 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_20px_50px_-15px_rgba(0,0,0,0.65)] group-hover/frame:border-sky-400/45"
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
  color = "#38BDF8",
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
        className={`pointer-events-none absolute -top-1 -left-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-[#07090D] transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -top-1 -right-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-[#07090D] transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -bottom-1 -left-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-[#07090D] transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -bottom-1 -right-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-[#07090D] transition-all duration-150 ${cls}`}
      />
    </>
  );
}
