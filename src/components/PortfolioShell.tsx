"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CanvasToolbar } from "./CanvasToolbar";
import { SwarmEngine } from "./SwarmEngine";
import {
  createPieceMap,
  SwarmProvider,
  type CursorHighlightEvent,
  type PieceId,
  type PieceState,
} from "./SwarmContext";
import { HeroSection } from "./HeroSection";
import { ExperienceSection } from "./ExperienceSection";
import { ProjectsSection } from "./ProjectsSection";
import { SkillsSection } from "./SkillsSection";
import { ContactSection } from "./ContactSection";
import { CanvasStatusBar } from "./CanvasStatusBar";

export function PortfolioShell() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [cursorsEnabled, setCursorsEnabled] = useState(true);
  const [buildRunId, setBuildRunId] = useState(1);
  const [instantFinishTick, setInstantFinishTick] = useState(0);
  const [toolbarVisible, setToolbarVisible] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [pieces, setPieces] = useState<Record<PieceId, PieceState>>(() =>
    createPieceMap("hidden")
  );
  const [activeHighlight, setActiveHighlight] =
    useState<CursorHighlightEvent | null>(null);
  const [typingState, setTypingState] = useState({
    typedHeroName: "",
    typedHeroRole: "",
    nameCaretOn: false,
    roleCaretOn: false,
    heroSelectionFlash: false,
    heroPenDrawn: false,
  });

  // Global "/" cursor chat and "Escape" instant skip shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !chatOpen) {
        setInstantFinishTick((t) => t + 1);
        return;
      }
      if (e.key !== "/") return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (isTyping) return;

      e.preventDefault();
      setChatOpen((prev) => !prev);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [chatOpen]);

  const handleSetPiece = useCallback((id: PieceId, state: PieceState) => {
    setPieces((prev) => (prev[id] === state ? prev : { ...prev, [id]: state }));
  }, []);

  const handleLandAllPieces = useCallback(() => {
    setPieces(createPieceMap("landed"));
  }, []);

  const handleSetHeroTyping = useCallback(
    (patch: Partial<typeof typingState>) => {
      setTypingState((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleCursors = () => {
    setCursorsEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setActiveHighlight(null);
        setToolbarVisible(true);
        setPieces(createPieceMap("landed"));
        setTypingState({
          typedHeroName: "Dharamveer A",
          typedHeroRole:
            "Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder",
          nameCaretOn: false,
          roleCaretOn: false,
          heroSelectionFlash: false,
          heroPenDrawn: true,
        });
      } else {
        setToolbarVisible(false);
        setPieces(createPieceMap("hidden"));
        setTypingState({
          typedHeroName: "",
          typedHeroRole: "",
          nameCaretOn: false,
          roleCaretOn: false,
          heroSelectionFlash: false,
          heroPenDrawn: false,
        });
        setBuildRunId((n) => n + 1);
      }
      return next;
    });
  };

  const handleReplayBuild = () => {
    setActiveHighlight(null);
    setCursorsEnabled(true);
    setToolbarVisible(false);
    setPieces(createPieceMap("hidden"));
    setTypingState({
      typedHeroName: "",
      typedHeroRole: "",
      nameCaretOn: false,
      roleCaretOn: false,
      heroSelectionFlash: false,
      heroPenDrawn: false,
    });
    setBuildRunId((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleInstantFinish = () => {
    setInstantFinishTick((n) => n + 1);
  };

  const allBuilt = Object.values(pieces).every((p) => p === "landed");

  return (
    <SwarmProvider
      value={{
        pieces,
        toolbarVisible,
        activeHighlight: cursorsEnabled ? activeHighlight : null,
        cursorsEnabled,
        ...typingState,
      }}
    >
      <div
        ref={rootRef}
        className="relative flex min-h-screen flex-col overflow-x-clip"
      >
        {/* Top & Left Figma Rulers appear once Hero lands */}
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden lg:flex fixed top-0 left-5 right-0 z-30 h-5 items-center justify-between border-b border-[#E3E6ED] bg-[#F2F4F7]/90 px-8 font-mono text-[10px] text-zinc-400 backdrop-blur-xs transition-opacity duration-500 ${
            toolbarVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <span>0</span>
          <span>240</span>
          <span>480</span>
          <span>720</span>
          <span>960</span>
          <span>1200</span>
          <span>1440</span>
        </div>
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden lg:block fixed top-0 left-0 bottom-0 z-30 w-5 border-r border-[#E3E6ED] bg-[#F2F4F7]/90 transition-opacity duration-500 ${
            toolbarVisible ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Solo-to-Split Swarm Cursors Overlay */}
        <SwarmEngine
          rootRef={rootRef}
          cursorsEnabled={cursorsEnabled}
          buildRunId={buildRunId}
          instantFinishTick={instantFinishTick}
          onSetPiece={handleSetPiece}
          onLandAllPieces={handleLandAllPieces}
          onSetToolbarVisible={setToolbarVisible}
          onSetHeroTyping={handleSetHeroTyping}
          onHighlightTarget={setActiveHighlight}
          chatOpen={chatOpen}
          onCloseChat={() => setChatOpen(false)}
          onPointerCoords={setCoords}
        />

        {/* Floating Skip Intro Pill during initial blank -> split choreography */}
        {!toolbarVisible && cursorsEnabled && (
          <button
            type="button"
            onClick={handleInstantFinish}
            data-no-ping
            className="fixed top-5 right-5 z-50 rounded-full border border-zinc-200 bg-white/90 px-3.5 py-1.5 font-mono text-xs font-medium text-zinc-700 shadow-md backdrop-blur-sm transition-colors hover:border-[#0D99FF] hover:text-[#0D99FF]"
          >
            Skip intro (Esc)
          </button>
        )}

        <div className="pt-3 lg:pt-7">
          <div />
        </div>
        <CanvasToolbar
          visible={toolbarVisible}
          cursorsEnabled={cursorsEnabled}
          allBuilt={allBuilt}
          onToggleCursors={handleToggleCursors}
          onReplayBuild={handleReplayBuild}
          onInstantFinish={handleInstantFinish}
          chatOpen={chatOpen}
          onToggleChat={() => setChatOpen((prev) => !prev)}
        />

        <main className="mx-auto mt-5 sm:mt-8 flex w-full max-w-6xl flex-1 flex-col gap-8 sm:gap-12 px-3 sm:px-6 lg:pl-10">
          <HeroSection />
          <ExperienceSection />
          <ProjectsSection />
          <SkillsSection />
          <ContactSection />
        </main>

        <div
          className={`lg:pl-5 transition-opacity duration-500 ${
            toolbarVisible ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <CanvasStatusBar
            coords={coords}
            cursorsEnabled={cursorsEnabled}
            allBuilt={allBuilt}
          />
        </div>
      </div>
    </SwarmProvider>
  );
}
