"use client";

import React, { createContext, useContext } from "react";

export type SectionId =
  | "hero"
  | "experience"
  | "projects"
  | "skills"
  | "contact";

export type PieceState = "hidden" | "staged" | "landed";

export type PieceId =
  | "heroFrame"
  | "heroBadge"
  | "heroSummary"
  | "heroCta"
  | "heroPhoto"
  | "heroSpec"
  | "heroNote1"
  | "heroNote2"
  | "expHeader"
  | "exp0"
  | "exp1"
  | "projHeader"
  | "proj0"
  | "proj1"
  | "proj2"
  | "proj3"
  | "skillHeader"
  | "skillLc"
  | "skillStack"
  | "skillEdu"
  | "skillAwards"
  | "skillCerts"
  | "contactHeader"
  | "contactInfo"
  | "contactForm";

export interface CursorHighlightEvent {
  targetId: string;
  color: string;
  name: string;
}

export const ALL_PIECE_IDS: PieceId[] = [
  "heroFrame",
  "heroBadge",
  "heroSummary",
  "heroCta",
  "heroPhoto",
  "heroSpec",
  "heroNote1",
  "heroNote2",
  "expHeader",
  "exp0",
  "exp1",
  "projHeader",
  "proj0",
  "proj1",
  "proj2",
  "proj3",
  "skillHeader",
  "skillLc",
  "skillStack",
  "skillEdu",
  "skillAwards",
  "skillCerts",
  "contactHeader",
  "contactInfo",
  "contactForm",
];

export function createPieceMap(defaultState: PieceState): Record<PieceId, PieceState> {
  const map = {} as Record<PieceId, PieceState>;
  ALL_PIECE_IDS.forEach((id) => {
    map[id] = defaultState;
  });
  return map;
}

interface SwarmContextValue {
  pieces: Record<PieceId, PieceState>;
  toolbarVisible: boolean;
  activeHighlight: CursorHighlightEvent | null;
  cursorsEnabled: boolean;
  typedHeroName: string;
  typedHeroRole: string;
  nameCaretOn: boolean;
  roleCaretOn: boolean;
  heroSelectionFlash: boolean;
  heroPenDrawn: boolean;
}

const SwarmContext = createContext<SwarmContextValue>({
  pieces: createPieceMap("landed"),
  toolbarVisible: true,
  activeHighlight: null,
  cursorsEnabled: true,
  typedHeroName: "Dharamveer A",
  typedHeroRole:
    "Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder",
  nameCaretOn: false,
  roleCaretOn: false,
  heroSelectionFlash: false,
  heroPenDrawn: true,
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
