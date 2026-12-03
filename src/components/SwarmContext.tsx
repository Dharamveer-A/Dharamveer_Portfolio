"use client";

import React, { createContext, useContext } from "react";

export type SectionId =
  | "hero"
  | "experience"
  | "projects"
  | "skills"
  | "contact";

export interface CursorHighlightEvent {
  targetId: string;
  color: string;
  name: string;
}

interface SwarmContextValue {
  cursorsEnabled: boolean;
  instantMode: boolean;
  toolbarVisible: boolean;
  revealedFrames: Record<SectionId, boolean>;
  activeHighlight: CursorHighlightEvent | null;
  typedValues: Record<string, string>;
  activeCarets: Record<string, boolean>;
  heroSelectionFlash: boolean;
  heroPenDrawn: boolean;
  leetcodeSolvedDisplay: number;
}

export const INITIAL_FRAMES: Record<SectionId, boolean> = {
  hero: false,
  experience: false,
  projects: false,
  skills: false,
  contact: false,
};

export const ALL_FRAMES_REVEALED: Record<SectionId, boolean> = {
  hero: true,
  experience: true,
  projects: true,
  skills: true,
  contact: true,
};

const SwarmContext = createContext<SwarmContextValue>({
  cursorsEnabled: true,
  instantMode: true,
  toolbarVisible: true,
  revealedFrames: ALL_FRAMES_REVEALED,
  activeHighlight: null,
  typedValues: {},
  activeCarets: {},
  heroSelectionFlash: false,
  heroPenDrawn: true,
  leetcodeSolvedDisplay: 455,
});

export function SwarmProvider({
  value,
  children,
}: {
  value: SwarmContextValue;
  children: React.ReactNode;
}) {
  return (
    <SwarmContext.Provider value={value}>{children}</SwarmContext.Provider>
  );
}

export function useSwarm() {
  return useContext(SwarmContext);
}

/**
 * Renders live typed text during self-building animations, or full text immediately
 * when animations are off / skipped / completed.
 */
export function TypedText({
  id,
  text,
  className = "",
  highlight = false,
  growOnType = false,
}: {
  id: string;
  text: string;
  className?: string;
  highlight?: boolean;
  growOnType?: boolean;
}) {
  const { cursorsEnabled, instantMode, typedValues, activeCarets } = useSwarm();

  if (!cursorsEnabled || instantMode) {
    return <span className={className}>{text}</span>;
  }

  const current = typedValues[id] ?? "";
  const showCaret = Boolean(activeCarets[id]);
  const progress = text.length > 0 ? Math.min(1, current.length / text.length) : 1;
  const growScale = growOnType ? 0.72 + 0.28 * progress : 1;

  return (
    <span
      className={`${className} ${growOnType ? "inline-block transition-transform duration-100 ease-out" : ""}`}
      style={
        growOnType
          ? {
              transform: `scale(${growScale.toFixed(3)})`,
              transformOrigin: "left center",
            }
          : undefined
      }
    >
      <span
        className={`rounded px-0.5 transition-colors duration-200 ${
          highlight ? "bg-sky-400/25" : "bg-transparent"
        }`}
      >
        {current}
      </span>
      {showCaret && <span className="swarm-caret" />}
    </span>
  );
}
