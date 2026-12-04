"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CanvasToolbar } from "./CanvasToolbar";
import { PageSpotlight } from "./InteractiveGlass";
import { SwarmEngine } from "./SwarmEngine";
import {
  ALL_FRAMES_REVEALED,
  INITIAL_FRAMES,
  SwarmProvider,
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

  const [instantMode, setInstantMode] = useState(false);
  const [navbarChromeVisible, setNavbarChromeVisible] = useState(false);
  const [revealedFrames, setRevealedFrames] =
    useState<Record<SectionId, boolean>>(INITIAL_FRAMES);
  const [typedValues, setTypedValues] = useState<Record<string, string>>({});
  const [activeCarets, setActiveCarets] = useState<Record<string, boolean>>({});
  const [heroSelectionFlash, setHeroSelectionFlash] = useState(false);
  const [heroPenDrawn, setHeroPenDrawn] = useState(false);
  const [leetcodeSolvedDisplay, setLeetcodeSolvedDisplay] = useState(0);

  const handleGoLive = useCallback(() => {
    setInstantMode(true);
    setNavbarChromeVisible(true);
    setRevealedFrames(ALL_FRAMES_REVEALED);
    setHeroPenDrawn(true);
    setHeroSelectionFlash(false);
    setLeetcodeSolvedDisplay(dharamveerData.leetcode.totalSolved);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleGoLive();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGoLive]);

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

  return (
    <SwarmProvider
      value={{
        cursorsEnabled: !instantMode,
        instantMode,
        toolbarVisible: navbarChromeVisible,
        revealedFrames,
        activeHighlight: null,
        typedValues,
        activeCarets,
        heroSelectionFlash,
        heroPenDrawn,
        leetcodeSolvedDisplay,
      }}
    >
      <div
        ref={rootRef}
        data-swarm-active={!instantMode ? "true" : "false"}
        className="relative flex min-h-screen flex-col overflow-x-clip"
      >
        <div
          aria-hidden="true"
          className="glass-backdrop-mesh pointer-events-none fixed inset-0 z-0 opacity-60"
        />

        <PageSpotlight />

        <SwarmEngine
          rootRef={rootRef}
          instantMode={instantMode}
          onRevealFrame={handleRevealFrame}
          onResetFrames={handleResetFrames}
          onRevealAllFrames={handleRevealAllFrames}
          onSetToolbarVisible={setNavbarChromeVisible}
          onTypePatch={handleTypePatch}
          onResetTyped={handleResetTyped}
          onSetSelectionFlash={setHeroSelectionFlash}
          onSetPenDrawn={setHeroPenDrawn}
          onSetLeetcodeCount={setLeetcodeSolvedDisplay}
          onSwarmComplete={handleGoLive}
        />

        <CanvasToolbar chromeVisible={navbarChromeVisible} />

        <main className="relative z-10 flex-1">
          <HeroSection />
          <ExperienceSection />
          <ProjectsSection />
          <SkillsSection />
          <ContactSection />
        </main>

        <div
          className={`relative z-10 transition-opacity duration-500 ${
            navbarChromeVisible
              ? "opacity-100"
              : "opacity-0 pointer-events-none"
          }`}
        >
          <CanvasStatusBar />
        </div>
      </div>
    </SwarmProvider>
  );
}
