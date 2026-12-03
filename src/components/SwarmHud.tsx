"use client";

import React from "react";
import {
  Compass,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { SoundStatus } from "@/lib/swarmAudio";

export type SwarmSpeed = 1 | 2 | 3;

interface SwarmHudProps {
  visible: boolean;
  hiddenByUser: boolean;
  completed: boolean;
  speed: SwarmSpeed;
  tourEnabled: boolean;
  soundStatus: SoundStatus;
  onChangeSpeed: (s: SwarmSpeed) => void;
  onToggleTour: () => void;
  onToggleSound: () => void;
  onReplay: () => void;
  onGoLive: () => void;
  onToggleHide: () => void;
}

export function SwarmHud({
  visible,
  hiddenByUser,
  completed,
  speed,
  tourEnabled,
  soundStatus,
  onChangeSpeed,
  onToggleTour,
  onToggleSound,
  onReplay,
  onGoLive,
  onToggleHide,
}: SwarmHudProps) {
  if (!visible) return null;

  if (hiddenByUser) {
    return (
      <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-50">
        <button
          type="button"
          onClick={onToggleHide}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0F141D]/85 px-3 py-1.5 font-mono text-[11px] text-slate-300 shadow-lg backdrop-blur-xl transition-colors hover:border-sky-400/60 hover:text-white"
          title="Show rebuild controls (H)"
        >
          <Eye className="h-3.5 w-3.5 text-sky-400" />
          <span>Controls (H)</span>
        </button>
      </div>
    );
  }

  return (
    <div
      data-swarm-hud
      className="fixed bottom-3 sm:bottom-5 left-1/2 z-50 w-[calc(100vw-20px)] max-w-fit -translate-x-1/2"
    >
      <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 rounded-2xl border border-white/15 bg-[#0E131C]/92 px-2 py-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
        {/* Speed Selector */}
        <div
          className="flex items-center rounded-xl border border-white/[0.08] bg-white/[0.04] p-0.5"
          role="group"
          aria-label="Rebuild speed"
        >
          {([1, 2, 3] as const).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => onChangeSpeed(val)}
              className={`rounded-lg px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                speed === val
                  ? "bg-sky-400 text-slate-950 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
              title={`Build speed ${val}x (Key ${val})`}
            >
              {val}×
            </button>
          ))}
        </div>

        {/* Tour Auto-Scroll */}
        <button
          type="button"
          onClick={onToggleTour}
          aria-pressed={tourEnabled}
          className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
            tourEnabled
              ? "border border-emerald-400/45 bg-emerald-400/15 text-emerald-300"
              : "border border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white"
          }`}
          title="Auto-scroll tour along with cursors (T)"
        >
          <Compass className="h-3.5 w-3.5 shrink-0" />
          <span>Tour</span>
        </button>

        {/* Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
            soundStatus === "unmuted"
              ? "border border-sky-400/40 bg-sky-400/15 text-sky-300"
              : soundStatus === "locked"
                ? "border border-amber-400/45 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25"
                : "border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
          }`}
          title="Toggle synthesized audio (M)"
        >
          {soundStatus === "muted" ? (
            <VolumeX className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="hidden sm:inline">
            {soundStatus === "locked"
              ? "Tap for sound"
              : soundStatus === "muted"
                ? "Muted"
                : "Sound"}
          </span>
        </button>

        <span className="hidden sm:inline-block h-4 w-px bg-white/10" />

        {/* Replay */}
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1.5 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:bg-white/10 hover:text-white"
          title="Replay Swarm Rebuild (R)"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Replay</span>
        </button>

        {/* Go Live Primary Button */}
        <button
          type="button"
          onClick={onGoLive}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-[11px] font-semibold transition-all ${
            completed
              ? "bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.4)] hover:bg-emerald-300"
              : "bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.3)] hover:bg-sky-300"
          }`}
          title="Go live to interactive portfolio (Esc)"
        >
          {completed ? (
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Play className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>Go live</span>
        </button>

        {/* Hide HUD */}
        <button
          type="button"
          onClick={onToggleHide}
          className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 transition-colors hover:border-white/25 hover:text-white"
          title="Hide HUD (H)"
          aria-label="Hide controls"
        >
          <EyeOff className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
