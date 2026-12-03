"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CanvasToolbar } from "./CanvasToolbar";
import { SwarmEngine } from "./SwarmEngine";
import {
  ALL_FRAMES_REVEALED,
  INITIAL_FRAMES,
  SwarmProvider,
  type CursorHighlightEvent,
  type SectionId,
} from "./SwarmContext";
import { HeroSection } from "./HeroSection";
import { ExperienceSection } from "./ExperienceSection";
import { ProjectsSection } from "./ProjectsSection";
import { SkillsSection } from "./SkillsSection";
import { ContactSection } from "./ContactSection";
import { CanvasStatusBar } from "./CanvasStatusBar";
import { dharamveerData } from "@/data/portfolio";

export function PortfolioShell() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [cursorsEnabled, setCursorsEnabled] = useState(true);
  const [instantMode, setInstantMode] = useState(false);
  const [buildRunId, setBuildRunId] = useState(1);
  const [instantFinishTick, setInstantFinishTick] = useState(0);
  const [navbarChromeVisible, setNavbarChromeVisible] = useState(false);
  const [revealedFrames, setRevealedFrames] =
    useState<Record<SectionId, boolean>>(INITIAL_FRAMES);
  const [activeHighlight, setActiveHighlight] =
    useState<CursorHighlightEvent | null>(null);
  const [typedValues, setTypedValues] = useState<Record<string, string>>({});
  const [activeCarets, setActiveCarets] = useState<Record<string, boolean>>({});
  const [heroSelectionFlash, setHeroSelectionFlash] = useState(false);
  const [heroPenDrawn, setHeroPenDrawn] = useState(false);
  const [leetcodeSolvedDisplay, setLeetcodeSolvedDisplay] = useState(0);
  const [swarmCompleted, setSwarmCompleted] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInstantMode(true);
        setSwarmCompleted(true);
        setInstantFinishTick((t) => t + 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleRevealFrame = useCallback((id: SectionId) => {
    setRevealedFrames((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const handleResetFrames = useCallback(() => {
    setRevealedFrames(INITIAL_FRAMES);
  }, []);

  const handleRevealAllFrames = useCallback(() => {
    setRevealedFrames(ALL_FRAMES_REVEALED);
  }, []);

  const handleTypePatch = useCallback(
    (key: string, value: string, caretActive: boolean) => {
      setTypedValues((prev) => ({ ...prev, [key]: value }));
      setActiveCarets((prev) => ({ ...prev, [key]: caretActive }));
    },
    []
  );

  const handleResetTyped = useCallback(() => {
    setTypedValues({});
    setActiveCarets({});
  }, []);

  const handleToggleCursors = () => {
    setCursorsEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setInstantMode(true);
        setSwarmCompleted(true);
        setNavbarChromeVisible(true);
        setRevealedFrames(ALL_FRAMES_REVEALED);
        setHeroPenDrawn(true);
        setHeroSelectionFlash(false);
        setLeetcodeSolvedDisplay(dharamveerData.leetcode.totalSolved);
      } else {
        setInstantMode(false);
        setSwarmCompleted(false);
        setNavbarChromeVisible(false);
        setRevealedFrames(INITIAL_FRAMES);
        setTypedValues({});
        setActiveCarets({});
        setHeroPenDrawn(false);
        setLeetcodeSolvedDisplay(0);
        setBuildRunId((n) => n + 1);
      }
      return next;
    });
  };

  const handleReplayBuild = () => {
    setActiveHighlight(null);
    setCursorsEnabled(true);
    setInstantMode(false);
    setSwarmCompleted(false);
    setNavbarChromeVisible(false);
    setRevealedFrames(INITIAL_FRAMES);
    setTypedValues({});
    setActiveCarets({});
    setHeroSelectionFlash(false);
    setHeroPenDrawn(false);
    setLeetcodeSolvedDisplay(0);
    setBuildRunId((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleInstantFinish = () => {
    setInstantMode(true);
    setSwarmCompleted(true);
    setInstantFinishTick((n) => n + 1);
  };

  const allBuilt = swarmCompleted && Object.values(revealedFrames).every(Boolean);

  return (
    <SwarmProvider
      value={{
        cursorsEnabled,
        instantMode,
        toolbarVisible: navbarChromeVisible,
        revealedFrames,
        activeHighlight: cursorsEnabled ? activeHighlight : null,
        typedValues,
        activeCarets,
        heroSelectionFlash,
        heroPenDrawn,
        leetcodeSolvedDisplay,
      }}
    >
      <div
        ref={rootRef}
        data-swarm-active={cursorsEnabled && !instantMode ? "true" : "false"}
        className="relative flex min-h-screen flex-col overflow-x-clip"
      >
        {/* Top & Left Dark Studio Rulers */}
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden lg:flex fixed top-0 left-5 right-0 z-30 h-5 items-center justify-between border-b border-white/[0.06] bg-[#0B0E14]/90 px-8 font-mono text-[10px] text-slate-500 backdrop-blur-xs transition-opacity duration-500 ${
            navbarChromeVisible ? "opacity-100" : "opacity-0"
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
          className={`pointer-events-none hidden lg:block fixed top-0 left-0 bottom-0 z-30 w-5 border-r border-white/[0.06] bg-[#0B0E14]/90 transition-opacity duration-500 ${
            navbarChromeVisible ? "opacity-100" : "opacity-0"
          }`}
        />

        <SwarmEngine
          rootRef={rootRef}
          cursorsEnabled={cursorsEnabled}
          buildRunId={buildRunId}
          instantFinishTick={instantFinishTick}
          onRevealFrame={handleRevealFrame}
          onResetFrames={handleResetFrames}
          onRevealAllFrames={handleRevealAllFrames}
          onSetToolbarVisible={setNavbarChromeVisible}
          onTypePatch={handleTypePatch}
          onResetTyped={handleResetTyped}
          onSetSelectionFlash={setHeroSelectionFlash}
          onSetPenDrawn={setHeroPenDrawn}
          onSetLeetcodeCount={setLeetcodeSolvedDisplay}
          onHighlightTarget={setActiveHighlight}
          onPointerCoords={setCoords}
          onSwarmComplete={() => setSwarmCompleted(true)}
        />

        {!navbarChromeVisible && cursorsEnabled && (
          <button
            type="button"
            onClick={handleInstantFinish}
            data-no-ping
            className="fixed bottom-4 left-4 z-50 rounded-full border border-white/10 bg-[#121722]/75 px-3 py-1 font-mono text-[11px] font-medium text-slate-400 backdrop-blur-md transition-colors hover:border-sky-400 hover:text-sky-300"
          >
            Skip (Esc)
          </button>
        )}

        <div className="pt-3 lg:pt-7">
          <div />
        </div>
        <CanvasToolbar
          chromeVisible={navbarChromeVisible}
          cursorsEnabled={cursorsEnabled}
          allBuilt={allBuilt}
          onToggleCursors={handleToggleCursors}
          onReplayBuild={handleReplayBuild}
          onInstantFinish={handleInstantFinish}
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
            navbarChromeVisible
              ? "opacity-100"
              : "opacity-0 pointer-events-none"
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
