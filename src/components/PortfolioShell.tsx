"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CanvasToolbar } from "./CanvasToolbar";
import { SwarmEngine } from "./SwarmEngine";
import { SwarmHud, type SwarmSpeed } from "./SwarmHud";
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
import { SwarmAudioEngine, type SoundStatus } from "@/lib/swarmAudio";

export function PortfolioShell() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [audio] = useState(() => new SwarmAudioEngine());

  const [cursorsEnabled, setCursorsEnabled] = useState(true);
  const [instantMode, setInstantMode] = useState(false);
  const [buildRunId, setBuildRunId] = useState(1);
  const [speed, setSpeed] = useState<SwarmSpeed>(1);
  const [tourEnabled, setTourEnabled] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [soundStatus, setSoundStatus] = useState<SoundStatus>("locked");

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

  const handleGoLive = useCallback(() => {
    audio.playGoLiveSweep();
    setInstantMode(true);
    setSwarmCompleted(true);
    setNavbarChromeVisible(true);
    setRevealedFrames(ALL_FRAMES_REVEALED);
    setHeroPenDrawn(true);
    setHeroSelectionFlash(false);
    setLeetcodeSolvedDisplay(dharamveerData.leetcode.totalSolved);
    setTourEnabled(false);
  }, [audio]);

  const handleReplayBuild = useCallback(() => {
    void audio.unlock().then(setSoundStatus);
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
    setHudHidden(false);
    setBuildRunId((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [audio]);

  const handleToggleSound = useCallback(() => {
    const cur = audio.getStatus();
    if (cur === "locked") {
      void audio.unlock().then(setSoundStatus);
    } else if (cur === "unmuted") {
      setSoundStatus(audio.setMuted(true));
    } else {
      setSoundStatus(audio.setMuted(false));
      void audio.unlock().then(setSoundStatus);
    }
  }, [audio]);

  // Unlock Web Audio cleanly on the first user click anywhere on page
  useEffect(() => {
    const unlockOnce = () => {
      void audio.unlock().then((st) => setSoundStatus(st));
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    return () => window.removeEventListener("pointerdown", unlockOnce);
  }, [audio]);

  // Keyboard shortcuts matching Swarm Rebuild (1/2/3, T, M, R, H, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === "escape") {
        handleGoLive();
      } else if (key === "1") {
        setSpeed(1);
      } else if (key === "2") {
        setSpeed(2);
      } else if (key === "3") {
        setSpeed(3);
      } else if (key === "t") {
        setTourEnabled((prev) => !prev);
      } else if (key === "m") {
        handleToggleSound();
      } else if (key === "r") {
        handleReplayBuild();
      } else if (key === "h") {
        setHudHidden((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGoLive, handleReplayBuild, handleToggleSound]);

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

  const handleTourAutoPause = useCallback(() => {
    setTourEnabled(false);
  }, []);

  const handleSwarmComplete = useCallback(() => {
    setSwarmCompleted(true);
  }, []);

  const handleToggleCursors = () => {
    setCursorsEnabled((prev) => {
      const next = !prev;
      if (!next) {
        handleGoLive();
      } else {
        handleReplayBuild();
      }
      return next;
    });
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
          instantMode={instantMode}
          buildRunId={buildRunId}
          speed={speed}
          tourEnabled={tourEnabled}
          audio={audio}
          onRevealFrame={handleRevealFrame}
          onResetFrames={handleResetFrames}
          onRevealAllFrames={handleRevealAllFrames}
          onSetToolbarVisible={setNavbarChromeVisible}
          onTypePatch={handleTypePatch}
          onResetTyped={handleResetTyped}
          onSetSelectionFlash={setHeroSelectionFlash}
          onSetPenDrawn={setHeroPenDrawn}
          onSetLeetcodeCount={setLeetcodeSolvedDisplay}
          onPointerCoords={setCoords}
          onTourAutoPause={handleTourAutoPause}
          onSwarmComplete={handleSwarmComplete}
        />

        <SwarmHud
          visible={cursorsEnabled && !instantMode}
          hiddenByUser={hudHidden}
          completed={swarmCompleted}
          speed={speed}
          tourEnabled={tourEnabled}
          soundStatus={soundStatus}
          onChangeSpeed={setSpeed}
          onToggleTour={() => setTourEnabled((prev) => !prev)}
          onToggleSound={handleToggleSound}
          onReplay={handleReplayBuild}
          onGoLive={handleGoLive}
          onToggleHide={() => setHudHidden((prev) => !prev)}
        />

        <div className="pt-3 lg:pt-7">
          <div />
        </div>
        <CanvasToolbar
          chromeVisible={navbarChromeVisible}
          cursorsEnabled={cursorsEnabled}
          onToggleCursors={handleToggleCursors}
          onReplayBuild={handleReplayBuild}
        />

        <main className="mx-auto mt-5 sm:mt-8 flex w-full max-w-6xl flex-1 flex-col gap-8 sm:gap-12 px-3 sm:px-6 lg:pl-10 pb-16 sm:pb-20">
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
