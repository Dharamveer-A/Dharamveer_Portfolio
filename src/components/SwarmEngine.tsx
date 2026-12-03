"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { MousePointer2 } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import type { SwarmAudioEngine } from "@/lib/swarmAudio";
import type { SectionId } from "./SwarmContext";
import type { SwarmSpeed } from "./SwarmHud";

type ToolMode = "arrow" | "cross" | "ibeam" | "pen";

interface AgentSpec {
  id: string;
  color: string;
  initialTool: ToolMode;
}

interface AgentPose {
  x: number;
  y: number;
  vx: number;
  vy: number;
  visible: boolean;
  scale: number;
  opacity: number;
  tool: ToolMode;
  altCopy: boolean;
}

interface AlignmentGuide {
  id: number;
  vertical?: number;
  horizontal?: number;
  yStart?: number;
  yEnd?: number;
  xStart?: number;
  xEnd?: number;
  color: string;
}

interface SwarmEngineProps {
  rootRef: React.RefObject<HTMLDivElement | null>;
  cursorsEnabled: boolean;
  instantMode: boolean;
  buildRunId: number;
  speed: SwarmSpeed;
  tourEnabled: boolean;
  audio: SwarmAudioEngine;
  onRevealFrame: (id: SectionId) => void;
  onResetFrames: () => void;
  onRevealAllFrames: () => void;
  onSetToolbarVisible: (visible: boolean) => void;
  onTypePatch: (key: string, value: string, caretActive: boolean) => void;
  onResetTyped: () => void;
  onSetSelectionFlash: (flash: boolean) => void;
  onSetPenDrawn: (drawn: boolean) => void;
  onSetLeetcodeCount: (count: number) => void;
  onPointerCoords: (coords: { x: number; y: number }) => void;
  onTourAutoPause: () => void;
  onSwarmComplete: () => void;
}

const SWARM_TEAM: AgentSpec[] = [
  { id: "arch", color: "#38BDF8", initialTool: "cross" },
  { id: "media", color: "#F472B6", initialTool: "cross" },
  { id: "writer", color: "#22D3EE", initialTool: "ibeam" },
  { id: "subwriter", color: "#A78BFA", initialTool: "ibeam" },
  { id: "cloner", color: "#FBBF24", initialTool: "arrow" },
  { id: "vector", color: "#34D399", initialTool: "pen" },
];

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function SwarmEngine({
  rootRef,
  cursorsEnabled,
  instantMode,
  buildRunId,
  speed,
  tourEnabled,
  audio,
  onRevealFrame,
  onResetFrames,
  onRevealAllFrames,
  onSetToolbarVisible,
  onTypePatch,
  onResetTyped,
  onSetSelectionFlash,
  onSetPenDrawn,
  onSetLeetcodeCount,
  onPointerCoords,
  onTourAutoPause,
  onSwarmComplete,
}: SwarmEngineProps) {
  const prefersReducedMotion = useReducedMotion();
  const [showCenterEmblem, setShowCenterEmblem] = useState(false);
  const [guides, setGuides] = useState<AlignmentGuide[]>([]);

  const cursorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const posesRef = useRef<Record<string, AgentPose>>({});
  const overlayLayerRef = useRef<HTMLDivElement | null>(null);
  const pointerDocRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 600,
    y: 360,
    active: false,
  });

  const speedRef = useRef<SwarmSpeed>(speed);
  const tourRef = useRef<boolean>(tourEnabled);
  const seqRef = useRef(1);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    tourRef.current = tourEnabled;
  }, [tourEnabled]);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const root = rootRef.current;
      const rr = root?.getBoundingClientRect();
      onPointerCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
      if (rr) {
        pointerDocRef.current = {
          x: e.clientX - rr.left,
          y: e.clientY - rr.top,
          active: true,
        };
      }
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [onPointerCoords, rootRef]);

  useEffect(() => {
    const cancelManualTour = () => {
      if (tourRef.current) {
        onTourAutoPause();
      }
    };
    window.addEventListener("wheel", cancelManualTour, { passive: true });
    window.addEventListener("touchmove", cancelManualTour, { passive: true });
    return () => {
      window.removeEventListener("wheel", cancelManualTour);
      window.removeEventListener("touchmove", cancelManualTour);
    };
  }, [onTourAutoPause]);

  const setCursorDom = (id: string, patch: Partial<AgentPose>) => {
    const cur = posesRef.current[id] ?? {
      x: 400,
      y: 300,
      vx: 0,
      vy: 0,
      visible: false,
      scale: 1,
      opacity: 0,
      tool: "arrow" as ToolMode,
      altCopy: false,
    };
    const next = { ...cur, ...patch };
    posesRef.current[id] = next;

    const el = cursorRefs.current[id];
    if (!el) return;
    el.style.opacity = next.visible ? String(next.opacity) : "0";
    el.style.transform = `translate3d(${Math.round(next.x)}px, ${Math.round(
      next.y
    )}px, 0) scale(${next.scale.toFixed(2)})`;
    el.setAttribute("data-tool", next.tool);
    el.setAttribute("data-alt", next.altCopy ? "true" : "false");
  };

  const resetDomElements = (built: boolean) => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>("[data-drag-el]").forEach((el) => {
      el.setAttribute("data-built", built ? "true" : "false");
      el.removeAttribute("data-dragging");
      el.style.transform = "";
      el.style.opacity = built ? "1" : "";
    });
  };

  const clearOverlayNodes = () => {
    if (overlayLayerRef.current) {
      overlayLayerRef.current.innerHTML = "";
    }
  };

  useEffect(() => {
    if (prefersReducedMotion || !cursorsEnabled || instantMode) {
      SWARM_TEAM.forEach((a) =>
        setCursorDom(a.id, { visible: false, opacity: 0 })
      );
      clearOverlayNodes();
      resetDomElements(true);
      const t = window.setTimeout(() => {
        setShowCenterEmblem(false);
        setGuides([]);
        onRevealAllFrames();
        onSetToolbarVisible(true);
        onSetPenDrawn(true);
        onSetSelectionFlash(false);
        onSetLeetcodeCount(dharamveerData.leetcode.totalSolved);
        onSwarmComplete();
      }, 0);
      return () => window.clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cursorsEnabled, instantMode, prefersReducedMotion]);

  useEffect(() => {
    if (!cursorsEnabled || instantMode || prefersReducedMotion) return;

    let cancelled = false;
    const activeRafs = new Set<number>();
    const activeTimers = new Set<number>();

    const trackRaf = (cb: (now: number) => void) => {
      const id = requestAnimationFrame((now) => {
        activeRafs.delete(id);
        if (!cancelled) cb(now);
      });
      activeRafs.add(id);
      return id;
    };

    /** Speed-aware sleep that responds immediately to 1x / 2x / 3x changes. */
    const sleepScaled = (baseMs: number) =>
      new Promise<void>((resolve) => {
        if (cancelled) return resolve();
        let remaining = baseMs;
        let last = performance.now();
        const step = (now: number) => {
          const dt = Math.min(60, now - last);
          last = now;
          remaining -= dt * speedRef.current;
          if (remaining <= 0 || cancelled) {
            resolve();
          } else {
            trackRaf(step);
          }
        };
        trackRaf(step);
      });

    const addGuide = (guide: Omit<AlignmentGuide, "id">, holdMs = 680) => {
      const id = seqRef.current++;
      setGuides((prev) => [...prev.slice(-5), { ...guide, id }]);
      const rootW = rootRef.current?.clientWidth || 1200;
      const xRef = guide.vertical ?? guide.xStart ?? rootW * 0.5;
      audio.playGuideSnap(clamp(xRef / rootW, 0, 1));
      const tid = window.setTimeout(() => {
        activeTimers.delete(tid);
        if (!cancelled) {
          setGuides((prev) => prev.filter((item) => item.id !== id));
        }
      }, holdMs);
      activeTimers.add(tid);
    };

    const measureBox = (dragId: string) => {
      const root = rootRef.current;
      if (!root) return null;
      const slot = root.querySelector<HTMLElement>(`[data-drag-slot="${dragId}"]`);
      const target = root.querySelector<HTMLElement>(`[data-drag-el="${dragId}"]`);
      const measureEl = target && target.getBoundingClientRect().width > 0 ? target : slot;
      if (!measureEl) return null;
      const rr = root.getBoundingClientRect();
      const r = measureEl.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      return {
        x: Math.round(r.left - rr.left),
        y: Math.round(r.top - rr.top),
        w: Math.round(r.width),
        h: Math.round(r.height),
        absTop: r.top,
        el: target,
      };
    };

    const moveCursor = (
      agentId: string,
      tx: number,
      ty: number,
      baseMs: number,
      opts?: { tool?: ToolMode; altCopy?: boolean }
    ) =>
      new Promise<void>((resolve) => {
        if (cancelled) return resolve();
        const start = posesRef.current[agentId] ?? {
          x: tx,
          y: ty,
          tool: "arrow" as ToolMode,
        };
        const sx = start.x;
        const sy = start.y;
        const dx = tx - sx;
        const dy = ty - sy;
        const bend = Math.max(-70, Math.min(70, (dy * 0.14 - dx * 0.1)));
        const cx = (sx + tx) * 0.5 + (dy >= 0 ? -bend : bend);
        const cy = (sy + ty) * 0.5 - Math.abs(bend) * 0.4;

        let elapsed = 0;
        let last = performance.now();

        const tick = (now: number) => {
          const dt = Math.min(50, now - last);
          last = now;
          elapsed += dt * speedRef.current;
          const rawT = clamp(elapsed / Math.max(80, baseMs), 0, 1);
          const t = easeInOutCubic(rawT);
          const u = 1 - t;
          const px = u * u * sx + 2 * u * t * cx + t * t * tx;
          const py = u * u * sy + 2 * u * t * cy + t * t * ty;

          setCursorDom(agentId, {
            x: px,
            y: py,
            visible: true,
            opacity: 1,
            scale: 1,
            tool: opts?.tool ?? start.tool,
            altCopy: opts?.altCopy ?? false,
          });

          if (rawT < 1 && !cancelled) {
            trackRaf(tick);
          } else {
            resolve();
          }
        };
        trackRaf(tick);
      });

    /**
     * Crosshair wireframe draw: drags from top-left -> bottom-right with a live
     * W x H Figma dimensions pill, then reveals the real DOM component.
     */
    const drawRectTask = async (
      agentId: string,
      dragId: string,
      color: string,
      opts?: { sweepImage?: boolean; snapGuide?: boolean; afterReveal?: () => Promise<void> | void }
    ) => {
      if (cancelled) return;
      const box = measureBox(dragId);
      if (!box) return;

      const rootW = rootRef.current?.clientWidth || 1200;
      const xRatio = clamp((box.x + box.w * 0.5) / rootW, 0, 1);

      await moveCursor(agentId, box.x, box.y, 260, { tool: "cross" });
      if (cancelled) return;

      audio.playMouseClick(xRatio, false);

      // Create temporary Figma wireframe + dimension badge
      const overlay = overlayLayerRef.current;
      const wire = document.createElement("div");
      const badge = document.createElement("span");
      if (overlay) {
        wire.style.cssText = `
          position:absolute;
          left:${box.x}px;
          top:${box.y}px;
          width:4px;
          height:4px;
          border:1.5px solid ${color};
          background:${color}14;
          border-radius:10px;
          pointer-events:none;
          box-shadow:0 0 0 1px ${color}25;
        `;
        // Corner handle squares
        [
          "top:-3px;left:-3px;",
          "top:-3px;right:-3px;",
          "bottom:-3px;left:-3px;",
          "bottom:-3px;right:-3px;",
        ].forEach((pos) => {
          const handle = document.createElement("i");
          handle.style.cssText = `position:absolute;${pos}width:6px;height:6px;background:#07090D;border:1.5px solid ${color};border-radius:1.5px;`;
          wire.appendChild(handle);
        });

        badge.style.cssText = `
          position:absolute;
          bottom:-22px;
          right:0;
          padding:1px 6px;
          border-radius:4px;
          background:${color};
          color:#07090D;
          font-family:ui-monospace,monospace;
          font-size:10px;
          font-weight:700;
          white-space:nowrap;
        `;
        badge.textContent = "0 × 0";
        wire.appendChild(badge);
        overlay.appendChild(wire);
      }

      // Animate diagonal box drag top-left -> bottom-right
      await new Promise<void>((resolve) => {
        const dragMs = clamp(240 + Math.hypot(box.w, box.h) * 0.35, 280, 480);
        let elapsed = 0;
        let last = performance.now();
        const step = (now: number) => {
          const dt = Math.min(50, now - last);
          last = now;
          elapsed += dt * speedRef.current;
          const t = easeInOutCubic(clamp(elapsed / dragMs, 0, 1));
          const w = Math.max(8, Math.round(box.w * t));
          const h = Math.max(8, Math.round(box.h * t));
          wire.style.width = `${w}px`;
          wire.style.height = `${h}px`;
          badge.textContent = `${w} × ${h}`;

          setCursorDom(agentId, {
            x: box.x + w,
            y: box.y + h,
            tool: "cross",
            visible: true,
            opacity: 1,
          });

          if (elapsed < dragMs && !cancelled) {
            trackRaf(step);
          } else {
            resolve();
          }
        };
        trackRaf(step);
      });

      if (cancelled) {
        wire.remove();
        return;
      }

      audio.playMouseClick(xRatio, true);
      const areaRatio = (box.w * box.h) / (rootW * 820);
      audio.playGlassNote(areaRatio, xRatio);

      if (opts?.snapGuide) {
        addGuide({
          vertical: box.x,
          yStart: Math.max(0, box.y - 24),
          yEnd: box.y + box.h + 24,
          horizontal: box.y,
          xStart: Math.max(0, box.x - 24),
          xEnd: box.x + box.w + 24,
          color: "#FB7185",
        });
      }

      if (box.el) {
        if (opts?.sweepImage) {
          box.el.setAttribute("data-built", "sweeping");
          await sleepScaled(540);
        }
        box.el.setAttribute("data-built", "true");
        box.el.style.opacity = "1";
      }

      wire.style.transition = "opacity 180ms ease";
      wire.style.opacity = "0";
      const rmTimer = window.setTimeout(() => {
        activeTimers.delete(rmTimer);
        wire.remove();
      }, 200);
      activeTimers.add(rmTimer);

      if (opts?.afterReveal) {
        await opts.afterReveal();
      }
    };

    /**
     * Alt-drag duplicate: selects master sibling card, drags a ghost wireframe copy
     * with red Figma distance measurements to the target card slot, then reveals.
     */
    const duplicateCardTask = async (
      agentId: string,
      masterDragId: string,
      copyDragId: string,
      color: string,
      opts?: { afterReveal?: () => Promise<void> | void }
    ) => {
      if (cancelled) return;
      const master = measureBox(masterDragId);
      const copy = measureBox(copyDragId);
      if (!copy) return;
      if (!master) {
        await drawRectTask(agentId, copyDragId, color, opts);
        return;
      }

      const startX = master.x + master.w * 0.45;
      const startY = master.y + master.h * 0.25;
      const endX = copy.x + copy.w * 0.45;
      const endY = copy.y + copy.h * 0.25;
      const rootW = rootRef.current?.clientWidth || 1200;

      await moveCursor(agentId, startX, startY, 240, { tool: "arrow", altCopy: true });
      if (cancelled) return;
      audio.playMouseClick(clamp(startX / rootW, 0, 1), false);

      const overlay = overlayLayerRef.current;
      const ghost = document.createElement("div");
      const gapBadge = document.createElement("div");
      if (overlay) {
        ghost.style.cssText = `
          position:absolute;
          left:${master.x}px;
          top:${master.y}px;
          width:${master.w}px;
          height:${master.h}px;
          border:1.5px dashed ${color};
          background:${color}12;
          border-radius:12px;
          pointer-events:none;
        `;
        const horizGap = Math.max(
          0,
          Math.round(
            copy.x >= master.x + master.w
              ? copy.x - (master.x + master.w)
              : master.y + master.h <= copy.y
                ? copy.y - (master.y + master.h)
                : 20
          )
        );
        gapBadge.style.cssText = `
          position:absolute;
          left:${Math.round(copy.x + copy.w * 0.5 - 22)}px;
          top:${Math.round(copy.y - 22)}px;
          padding:1px 6px;
          border-radius:4px;
          background:#F43F5E;
          color:#FFFFFF;
          font-family:ui-monospace,monospace;
          font-size:10px;
          font-weight:700;
          pointer-events:none;
        `;
        gapBadge.textContent = `⌥ ${horizGap}px`;
        overlay.appendChild(ghost);
        overlay.appendChild(gapBadge);
      }

      await new Promise<void>((resolve) => {
        const ms = 360;
        let elapsed = 0;
        let last = performance.now();
        const tick = (now: number) => {
          const dt = Math.min(50, now - last);
          last = now;
          elapsed += dt * speedRef.current;
          const t = easeInOutCubic(clamp(elapsed / ms, 0, 1));
          const gx = master.x + (copy.x - master.x) * t;
          const gy = master.y + (copy.y - master.y) * t;
          ghost.style.left = `${Math.round(gx)}px`;
          ghost.style.top = `${Math.round(gy)}px`;

          setCursorDom(agentId, {
            x: startX + (endX - startX) * t,
            y: startY + (endY - startY) * t,
            tool: "arrow",
            altCopy: true,
            visible: true,
            opacity: 1,
          });

          if (elapsed < ms && !cancelled) {
            trackRaf(tick);
          } else {
            resolve();
          }
        };
        trackRaf(tick);
      });

      ghost.remove();
      gapBadge.remove();
      if (cancelled) return;

      const xRatio = clamp(endX / rootW, 0, 1);
      audio.playMouseClick(xRatio, true);
      audio.playGlassNote((copy.w * copy.h) / (rootW * 820), xRatio);
      addGuide({
        vertical: copy.x,
        yStart: Math.max(0, copy.y - 20),
        yEnd: copy.y + copy.h + 20,
        color: "#FB7185",
      });

      if (copy.el) {
        copy.el.setAttribute("data-built", "true");
        copy.el.style.opacity = "1";
      }

      setCursorDom(agentId, { altCopy: false });

      if (opts?.afterReveal) {
        await opts.afterReveal();
      }
    };

    /** I-Beam live typing inside a slot with tactile key ticks. */
    const typeTextTask = async (
      agentId: string,
      patchKey: string,
      fullText: string,
      charBaseMs: number,
      chunkSize: number,
      anchorDragId: string
    ) => {
      if (cancelled) return;
      const box = measureBox(anchorDragId);
      const rootW = rootRef.current?.clientWidth || 1200;
      const startX = box ? box.x + 12 : rootW * 0.2;
      const baseY = box ? box.y + Math.min(48, box.h * 0.35) : 220;

      await moveCursor(agentId, startX, baseY, 170, { tool: "ibeam" });
      if (cancelled) return;

      onTypePatch(patchKey, "", true);
      for (let i = chunkSize; i <= fullText.length + chunkSize - 1; i += chunkSize) {
        if (cancelled) return;
        const end = Math.min(fullText.length, i);
        const done = end >= fullText.length;
        onTypePatch(patchKey, fullText.slice(0, end), !done);

        const ch = fullText[end - 1] ?? "";
        const spanW = box ? Math.min(box.w - 24, 340) : 240;
        const curX = startX + (spanW * end) / Math.max(1, fullText.length);
        setCursorDom(agentId, {
          x: curX,
          y: baseY,
          tool: "ibeam",
          visible: true,
          opacity: 1,
        });
        audio.playTypeTick(clamp(curX / rootW, 0, 1), ch === " ");
        await sleepScaled(charBaseMs);
      }
      onTypePatch(patchKey, fullText, false);
    };

    /** Pen-tool vector rubber-band stroke for hero SVG underline. */
    const drawPenUnderline = async (agentId: string) => {
      const root = rootRef.current;
      if (!root || cancelled) return;
      const pen = root.querySelector<HTMLElement>(`[data-drag-slot="hero-pen"]`);
      if (!pen) {
        onSetPenDrawn(true);
        return;
      }
      const rr = root.getBoundingClientRect();
      const pr = pen.getBoundingClientRect();
      const x1 = Math.round(pr.left - rr.left + 4);
      const y1 = Math.round(pr.top - rr.top + pr.height * 0.6);
      const x2 = Math.round(pr.left - rr.left + Math.max(40, pr.width - 6));
      const y2 = y1 - 2;

      await moveCursor(agentId, x1, y1, 200, { tool: "pen" });
      if (cancelled) return;

      const overlay = overlayLayerRef.current;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      if (overlay) {
        svg.setAttribute(
          "style",
          "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;"
        );
        line.setAttribute("x1", String(x1));
        line.setAttribute("y1", String(y1));
        line.setAttribute("x2", String(x1));
        line.setAttribute("y2", String(y1));
        line.setAttribute("stroke", "#38BDF8");
        line.setAttribute("stroke-width", "1.6");
        line.setAttribute("stroke-dasharray", "4 4");
        svg.appendChild(line);
        overlay.appendChild(svg);
      }

      await new Promise<void>((resolve) => {
        const ms = 320;
        let elapsed = 0;
        let last = performance.now();
        const tick = (now: number) => {
          const dt = Math.min(50, now - last);
          last = now;
          elapsed += dt * speedRef.current;
          const t = easeInOutCubic(clamp(elapsed / ms, 0, 1));
          const cx = x1 + (x2 - x1) * t;
          const cy = y1 + (y2 - y1) * t;
          line.setAttribute("x2", String(Math.round(cx)));
          line.setAttribute("y2", String(Math.round(cy)));
          setCursorDom(agentId, {
            x: cx,
            y: cy,
            tool: "pen",
            visible: true,
            opacity: 1,
          });
          if (elapsed < ms && !cancelled) {
            trackRaf(tick);
          } else {
            resolve();
          }
        };
        trackRaf(tick);
      });

      svg.remove();
      if (!cancelled) {
        onSetPenDrawn(true);
        audio.playGuideSnap(0.3);
      }
    };

    const scrollTourToSection = async (id: SectionId) => {
      if (!tourRef.current || cancelled) return;
      const el = document.getElementById(id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const targetY = Math.max(0, window.scrollY + rect.top - 96);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      await sleepScaled(260);
    };

    // Main Swarm Rebuild Master Orchestration
    const runSwarmRebuild = async () => {
      // Allow React mount/layout to stabilize cleanly before measuring
      await sleepScaled(40);
      if (cancelled) return;

      onResetFrames();
      onResetTyped();
      onSetToolbarVisible(false);
      onSetPenDrawn(false);
      onSetSelectionFlash(false);
      onSetLeetcodeCount(0);
      resetDomElements(false);
      clearOverlayNodes();
      setGuides([]);
      setShowCenterEmblem(true);

      const root = rootRef.current;
      const rootW = root?.clientWidth || 1200;
      const cx = Math.round(rootW / 2);
      const cy = Math.round(
        typeof window !== "undefined" ? window.innerHeight * 0.42 : 340
      );

      // Phase 0: Cursors orbit center favicon/studio emblem, then fan out
      audio.playAirSwell();
      await new Promise<void>((resolve) => {
        const orbitMs = 680;
        let elapsed = 0;
        let last = performance.now();
        const tick = (now: number) => {
          const dt = Math.min(50, now - last);
          last = now;
          elapsed += dt * speedRef.current;
          const p = clamp(elapsed / orbitMs, 0, 1);

          SWARM_TEAM.forEach((a, idx) => {
            const baseAngle = (idx / SWARM_TEAM.length) * Math.PI * 2;
            const angle = baseAngle + p * Math.PI * 1.45;
            const radius =
              44 +
              (idx % 2) * 18 +
              easeInOutCubic(Math.max(0, (p - 0.65) / 0.35)) * 120;
            const px = clamp(cx + Math.cos(angle) * radius, 24, rootW - 32);
            const py = Math.max(24, cy + Math.sin(angle) * radius * 0.72);

            setCursorDom(a.id, {
              x: px,
              y: py,
              visible: true,
              opacity: Math.min(1, p * 4),
              scale: 0.75 + 0.25 * easeOutCubic(p),
              tool: a.initialTool,
              altCopy: false,
            });
          });

          if (elapsed < orbitMs && !cancelled) {
            trackRaf(tick);
          } else {
            resolve();
          }
        };
        trackRaf(tick);
      });

      if (cancelled) return;
      setShowCenterEmblem(false);
      audio.playArpeggio();

      // WAVE 1: NAVBAR + HERO
      await Promise.all([
        drawRectTask("arch", "navBrand", "#38BDF8"),
        drawRectTask("media", "navLinks", "#F472B6"),
        drawRectTask("vector", "navActions", "#34D399", {
          afterReveal: () => onSetToolbarVisible(true),
        }),
      ]);

      await Promise.all([
        drawRectTask("media", "heroBadge", "#F472B6", { snapGuide: true }),
        drawRectTask("arch", "heroTitle", "#38BDF8", {
          snapGuide: true,
          afterReveal: async () => {
            await typeTextTask(
              "writer",
              "hero-college",
              `${dharamveerData.profile.college} · ${dharamveerData.profile.rollId}`,
              12,
              4,
              "heroTitle"
            );
            await typeTextTask(
              "writer",
              "hero-name",
              dharamveerData.profile.name,
              38,
              1,
              "heroTitle"
            );
            await drawPenUnderline("vector");
          },
        }),
        drawRectTask("media", "heroPhoto", "#F472B6", {
          sweepImage: true,
          snapGuide: true,
        }),
      ]);

      await Promise.all([
        drawRectTask("subwriter", "heroSummary", "#A78BFA", {
          afterReveal: async () => {
            await typeTextTask(
              "subwriter",
              "hero-role",
              "Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder",
              12,
              3,
              "heroSummary"
            );
            onSetSelectionFlash(true);
            await sleepScaled(220);
            onSetSelectionFlash(false);
            await typeTextTask(
              "subwriter",
              "hero-bio",
              dharamveerData.profile.summary,
              9,
              6,
              "heroSummary"
            );
          },
        }),
        drawRectTask("arch", "heroSpec", "#38BDF8", { snapGuide: true }),
      ]);

      await drawRectTask("vector", "heroCta", "#34D399");
      await drawRectTask("cloner", "heroNote1", "#FBBF24", {
        afterReveal: () => duplicateCardTask("cloner", "heroNote1", "heroNote2", "#FBBF24"),
      });

      if (cancelled) return;
      onRevealFrame("hero");

      // WAVE 2: EXPERIENCE
      await scrollTourToSection("experience");
      if (cancelled) return;

      await drawRectTask("subwriter", "expHeader", "#A78BFA", {
        afterReveal: () =>
          typeTextTask(
            "subwriter",
            "exp-heading",
            "Industry & Internship Experience",
            12,
            3,
            "expHeader"
          ),
      });

      await drawRectTask("arch", "exp0", "#38BDF8", {
        snapGuide: true,
        afterReveal: async () => {
          await Promise.all([
            typeTextTask("writer", "exp-role-0", "Odoo Development Intern", 14, 2, "exp0"),
            duplicateCardTask("cloner", "exp0", "exp1", "#FBBF24", {
              afterReveal: () =>
                typeTextTask("subwriter", "exp-role-1", "AI / NLP Domain Intern", 14, 2, "exp1"),
            }),
          ]);
        },
      });

      if (cancelled) return;
      onRevealFrame("experience");

      // WAVE 3: PROJECTS
      await scrollTourToSection("projects");
      if (cancelled) return;

      await drawRectTask("subwriter", "projHeader", "#A78BFA", {
        afterReveal: () =>
          typeTextTask(
            "subwriter",
            "proj-heading",
            "Featured Engineering Projects",
            12,
            3,
            "projHeader"
          ),
      });

      await drawRectTask("arch", "proj0", "#38BDF8", {
        snapGuide: true,
        afterReveal: async () => {
          await Promise.all([
            typeTextTask("writer", "proj-title-0", dharamveerData.projects[0].name, 13, 3, "proj0"),
            duplicateCardTask("cloner", "proj0", "proj1", "#FBBF24", {
              afterReveal: () =>
                typeTextTask("cloner", "proj-title-1", dharamveerData.projects[1].name, 14, 2, "proj1"),
            }),
          ]);
        },
      });

      await Promise.all([
        duplicateCardTask("media", "proj0", "proj2", "#F472B6", {
          afterReveal: () =>
            typeTextTask("subwriter", "proj-title-2", dharamveerData.projects[2].name, 14, 2, "proj2"),
        }),
        duplicateCardTask("vector", "proj1", "proj3", "#34D399", {
          afterReveal: () =>
            typeTextTask("vector", "proj-title-3", dharamveerData.projects[3].name, 14, 2, "proj3"),
        }),
      ]);

      if (cancelled) return;
      onRevealFrame("projects");

      // WAVE 4: DSA & STACK
      await scrollTourToSection("skills");
      if (cancelled) return;

      await Promise.all([
        drawRectTask("arch", "skillLc", "#38BDF8", {
          snapGuide: true,
          afterReveal: async () => {
            const target = dharamveerData.leetcode.totalSolved;
            const countTick = async () => {
              const countMs = 760;
              let elapsed = 0;
              let last = performance.now();
              await new Promise<void>((res) => {
                const tick = (now: number) => {
                  const dt = Math.min(50, now - last);
                  last = now;
                  elapsed += dt * speedRef.current;
                  const p = easeOutCubic(clamp(elapsed / countMs, 0, 1));
                  onSetLeetcodeCount(Math.round(target * p));
                  if (elapsed < countMs && !cancelled) {
                    trackRaf(tick);
                  } else {
                    res();
                  }
                };
                trackRaf(tick);
              });
            };
            await Promise.all([
              typeTextTask("writer", "skill-lc-title", "LeetCode DSA Progress", 12, 3, "skillLc"),
              countTick(),
            ]);
          },
        }),
        (async () => {
          await drawRectTask("cloner", "skillStack0", "#FBBF24", { snapGuide: true });
          await duplicateCardTask("cloner", "skillStack0", "skillStack1", "#FBBF24");
          await duplicateCardTask("media", "skillStack1", "skillStack2", "#F472B6");
        })(),
      ]);

      await drawRectTask("subwriter", "skillEdu", "#A78BFA", {
        afterReveal: () =>
          typeTextTask(
            "subwriter",
            "skill-edu-degree",
            dharamveerData.profile.degree,
            12,
            3,
            "skillEdu"
          ),
      });

      if (cancelled) return;
      onRevealFrame("skills");

      // WAVE 5: CONTACT
      await scrollTourToSection("contact");
      if (cancelled) return;

      await Promise.all([
        drawRectTask("subwriter", "contactInfo", "#A78BFA", {
          snapGuide: true,
          afterReveal: () =>
            typeTextTask(
              "subwriter",
              "contact-heading",
              "Open to AI/ML, Backend & SWE Internships.",
              11,
              3,
              "contactInfo"
            ),
        }),
        drawRectTask("arch", "contactForm", "#38BDF8", { snapGuide: true }),
      ]);

      if (cancelled) return;
      onRevealFrame("contact");
      audio.playFinishChord();
      onSwarmComplete();

      // Phase Finale: Cursors gently flock around mouse pointer until user clicks Go live
      const startFlock = performance.now();
      const flockTick = (now: number) => {
        if (cancelled) return;
        const rootNow = rootRef.current;
        const w = rootNow?.clientWidth || 1200;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;
        const sy = typeof window !== "undefined" ? window.scrollY : 0;
        const t = (now - startFlock) / 1000;

        const targetAnchorX = pointerDocRef.current.active
          ? pointerDocRef.current.x
          : w * 0.5 + Math.cos(t * 0.7) * 140;
        const targetAnchorY = pointerDocRef.current.active
          ? pointerDocRef.current.y
          : sy + vh * 0.5 + Math.sin(t * 1.1) * 70;

        SWARM_TEAM.forEach((a, idx) => {
          const cur = posesRef.current[a.id];
          if (!cur) return;
          const angle = t * (1.2 + idx * 0.14) + (idx / SWARM_TEAM.length) * Math.PI * 2;
          const orbitR = 46 + (idx % 3) * 20;
          const destX = clamp(targetAnchorX + Math.cos(angle) * orbitR, 16, w - 32);
          const destY = Math.max(20, targetAnchorY + Math.sin(angle) * orbitR * 0.72);
          const nx = cur.x + (destX - cur.x) * 0.085;
          const ny = cur.y + (destY - cur.y) * 0.085;

          setCursorDom(a.id, {
            x: nx,
            y: ny,
            tool: "arrow",
            altCopy: false,
            opacity: 0.78,
            scale: 0.9,
            visible: true,
          });
        });

        trackRaf(flockTick);
      };
      trackRaf(flockTick);
    };

    void runSwarmRebuild();

    return () => {
      cancelled = true;
      activeRafs.forEach((id) => cancelAnimationFrame(id));
      activeTimers.forEach((id) => window.clearTimeout(id));
      activeRafs.clear();
      activeTimers.clear();
      clearOverlayNodes();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildRunId, cursorsEnabled, instantMode, prefersReducedMotion]);

  if (!cursorsEnabled || instantMode || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
    >
      {/* Dynamic Wireframes, Spacing Pill, and Pen Preview Layer */}
      <div ref={overlayLayerRef} className="absolute inset-0" />

      {/* Center Studio Favicon Orbit Anchor */}
      {showCenterEmblem && (
        <div
          style={{ top: "42vh", left: "50%" }}
          className="fixed -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/40 bg-[#0F1521]/90 text-sky-400 shadow-[0_0_32px_rgba(56,189,248,0.28)] backdrop-blur-md"
        >
          <MousePointer2 className="h-5 w-5 -rotate-12" />
        </div>
      )}

      {/* Figma Red Alignment Guides */}
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        {guides.map((g) => (
          <g key={g.id}>
            {typeof g.vertical === "number" && (
              <line
                x1={g.vertical}
                y1={g.yStart ?? 0}
                x2={g.vertical}
                y2={g.yEnd ?? 400}
                stroke={g.color}
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.72"
              />
            )}
            {typeof g.horizontal === "number" && (
              <line
                x1={g.xStart ?? 0}
                y1={g.horizontal}
                x2={g.xEnd ?? 800}
                y2={g.horizontal}
                stroke={g.color}
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.72"
              />
            )}
          </g>
        ))}
      </svg>

      {/* Nameless Figma Multi-Tool Cursors */}
      {SWARM_TEAM.map((agent) => (
        <div
          key={agent.id}
          ref={(el) => {
            cursorRefs.current[agent.id] = el;
          }}
          data-tool={agent.initialTool}
          data-alt="false"
          style={{ opacity: 0, transform: "translate3d(-100px, -100px, 0)" }}
          className="group/cur absolute top-0 left-0 will-change-transform"
        >
          {/* Arrow Tool */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="hidden group-data-[tool=arrow]/cur:block"
            style={{ filter: `drop-shadow(0 0 6px ${agent.color}88)` }}
          >
            <path
              d="M4.6 3.9C4.2 3.1 4.9 2.4 5.7 2.8L20.6 9.4C21.5 9.8 21.4 11.1 20.4 11.3L13.9 12.9C13.4 13 13 13.4 12.9 13.9L11.3 20.4C11.1 21.4 9.8 21.5 9.4 20.6L4.6 3.9Z"
              fill={agent.color}
              stroke="#07090D"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>

          {/* Crosshair Tool */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="hidden -translate-x-1/2 -translate-y-1/2 group-data-[tool=cross]/cur:block"
            style={{ filter: `drop-shadow(0 0 6px ${agent.color}88)` }}
          >
            <path
              d="M12 4V20M4 12H20"
              stroke={agent.color}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="2.2" fill="#07090D" stroke={agent.color} strokeWidth="1.5" />
          </svg>

          {/* I-Beam Text Tool */}
          <svg
            width="20"
            height="22"
            viewBox="0 0 20 24"
            fill="none"
            className="hidden -translate-x-1/2 -translate-y-1/2 group-data-[tool=ibeam]/cur:block"
            style={{ filter: `drop-shadow(0 0 6px ${agent.color}88)` }}
          >
            <path
              d="M6 4H14M6 20H14M10 4V20"
              stroke={agent.color}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {/* Pen Tool Nib */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="hidden group-data-[tool=pen]/cur:block"
            style={{ filter: `drop-shadow(0 0 6px ${agent.color}88)` }}
          >
            <path
              d="M12 3L19 13L15 20H9L5 13L12 3Z"
              fill={agent.color}
              stroke="#07090D"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="13" r="1.8" fill="#07090D" />
          </svg>

          {/* Alt-Duplicate Badge (shown when option-dragging sibling cards) */}
          <span
            style={{ backgroundColor: agent.color }}
            className="hidden group-data-[alt=true]/cur:inline-block ml-4 -mt-1 rounded px-1 py-0.5 font-mono text-[9px] font-bold text-slate-950 shadow-sm"
          >
            ⌥
          </span>
        </div>
      ))}
    </div>
  );
}
