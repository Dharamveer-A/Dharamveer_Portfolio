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
  const accent = activeHighlight?.color ?? "#0D99FF";

  return (
    <section
      id={id}
      data-swarm-section={id}
      data-cursor-target={`${id}-frame`}
      className={`group/frame relative scroll-mt-24 ${className}`}
    >
      {/* Minimal Frame Header */}
      <div
        className={`mb-2 flex items-center justify-between px-0.5 font-mono text-xs transition-opacity duration-500 ${
          chromeVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <span
          className="inline-flex items-center gap-1.5 font-medium transition-colors"
          style={{ color: isSelected ? accent : "#6B7280" }}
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
          <span className="hidden sm:inline text-[11px] text-zinc-400 transition-colors group-hover/frame:text-[#0D99FF]">
            {dimensions}
          </span>
        )}
      </div>

      {/* Artboard Container */}
      <div
        className={`relative rounded-2xl border transition-all duration-500 ${
          !chromeVisible
            ? "border-transparent bg-transparent shadow-none"
            : isSelected
              ? "bg-white/95 backdrop-blur-[2px] shadow-[0_0_0_2px_rgba(13,153,255,0.22),0_12px_32px_-8px_rgba(18,20,23,0.08)]"
              : "border-[#E3E6ED] bg-white/95 backdrop-blur-[2px] shadow-[0_8px_30px_rgba(18,20,23,0.04)] group-hover/frame:border-[#0D99FF]/70"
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
  color = "#0D99FF",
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
        className={`pointer-events-none absolute -top-1 -left-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-white transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -top-1 -right-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-white transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -bottom-1 -left-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-white transition-all duration-150 ${cls}`}
      />
      <span
        aria-hidden="true"
        style={{ borderColor: color }}
        className={`pointer-events-none absolute -bottom-1 -right-1 z-20 h-2 w-2 rounded-[1px] border-[1.5px] bg-white transition-all duration-150 ${cls}`}
      />
    </>
  );
}
