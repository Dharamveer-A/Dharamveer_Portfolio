"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { dharamveerData } from "@/data/portfolio";
import type { CursorHighlightEvent, SectionId } from "./SwarmContext";

type CursorTool = "arrow" | "grab" | "cross" | "ibeam" | "pen";
type BinPhase = "hidden" | "open" | "swallowing" | "closing";

interface CursorDomPose {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  opacity: number;
  tool: CursorTool;
  visible: boolean;
}

interface GuideRect {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  showDims: boolean;
}

interface PingRipple {
  id: number;
  x: number;
  y: number;
  color: string;
  large?: boolean;
}

interface SwarmEngineProps {
  rootRef: React.RefObject<HTMLDivElement | null>;
  cursorsEnabled: boolean;
  buildRunId: number;
  instantFinishTick: number;
  onRevealFrame: (id: SectionId) => void;
  onResetFrames: () => void;
  onRevealAllFrames: () => void;
  onSetToolbarVisible: (visible: boolean) => void;
  onTypePatch: (key: string, value: string, caretActive: boolean) => void;
  onResetTyped: () => void;
  onSetSelectionFlash: (flash: boolean) => void;
  onSetPenDrawn: (drawn: boolean) => void;
  onSetLeetcodeCount: (count: number) => void;
  onHighlightTarget: (highlight: CursorHighlightEvent | null) => void;
  onPointerCoords: (coords: { x: number; y: number }) => void;
}

const SOLO_ORIGIN = { id: "origin", color: "#38BDF8" };

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

/**
 * Catmull-Rom spline evaluator across arbitrary points for organic curved paths.
 */
function evalCatmullRom(
  pts: Array<{ x: number; y: number }>,
  t: number
): { x: number; y: number } {
  const n = pts.length - 1;
  const scaled = clamp(t, 0, 1) * n;
  const i = Math.min(Math.floor(scaled), n - 1);
  const localT = scaled - i;

  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];

  const t2 = localT * localT;
  const t3 = t2 * localT;

  const x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * localT +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
  const y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * localT +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);

  return { x, y };
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export function SwarmEngine({
  rootRef,
  cursorsEnabled,
  buildRunId,
  instantFinishTick,
  onRevealFrame,
  onResetFrames,
  onRevealAllFrames,
  onSetToolbarVisible,
  onTypePatch,
  onResetTyped,
  onSetSelectionFlash,
  onSetPenDrawn,
  onSetLeetcodeCount,
  onHighlightTarget,
  onPointerCoords,
}: SwarmEngineProps) {
  const prefersReducedMotion = useReducedMotion();
  const [guides, setGuides] = useState<GuideRect[]>([]);
  const [ripples, setRipples] = useState<PingRipple[]>([]);
  const [binPhase, setBinPhase] = useState<BinPhase>("hidden");
  const [binPulseTick, setBinPulseTick] = useState(0);

  // Direct DOM refs for 60/120fps rAF cursor updates without React re-renders
  const cursorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cursorPoses = useRef<Record<string, CursorDomPose>>({});
  const tetherSvgRef = useRef<SVGSVGElement | null>(null);
  const tetherLines = useRef<Record<string, SVGLineElement | null>>({});
  const binRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(1);
  const activeRafs = useRef<Set<number>>(new Set());
  const builtSections = useRef<Set<SectionId>>(new Set());
  const cursorToolEls = useRef<Record<string, Record<CursorTool, SVGElement | null>>>({});

  // Sync mouse coordinates for footer HUD
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      onPointerCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [onPointerCoords]);

  const applyCursorDom = (id: string, pose: Partial<CursorDomPose>) => {
    const cur = cursorPoses.current[id] ?? {
      x: 500,
      y: 300,
      rotate: 0,
      scale: 1,
      opacity: 0,
      tool: "arrow",
      visible: false,
    };
    const next = { ...cur, ...pose };
    cursorPoses.current[id] = next;

    const el = cursorRefs.current[id];
    if (!el) return;
    el.style.opacity = next.visible ? String(next.opacity) : "0";
    el.style.transform = `translate3d(${Math.round(next.x)}px, ${Math.round(
      next.y
    )}px, 0) rotate(${next.rotate.toFixed(1)}deg) scale(${next.scale.toFixed(
      2
    )})`;

    if (pose.tool && cursorToolEls.current[id]) {
      const tools = cursorToolEls.current[id];
      (["arrow", "grab", "cross", "ibeam", "pen"] as CursorTool[]).forEach(
        (t) => {
          const svg = tools[t];
          if (svg) svg.style.display = t === next.tool ? "block" : "none";
        }
      );
    }
  };

  const hideAllCursorsDom = () => {
    [SOLO_ORIGIN.id, ...dharamveerData.swarmAgents.map((a) => a.id)].forEach(
      (id) => {
        applyCursorDom(id, { visible: false, opacity: 0, scale: 0.2, rotate: 0 });
        const line = tetherLines.current[id];
        if (line) line.setAttribute("opacity", "0");
      }
    );
  };

  const resetAllDomDragEls = (built: boolean) => {
    const root = rootRef.current;
    if (!root) return;
    const els = root.querySelectorAll<HTMLElement>("[data-drag-el]");
    els.forEach((el) => {
      el.setAttribute("data-built", built ? "true" : "false");
      el.removeAttribute("data-dragging");
      el.style.transform = "";
      el.style.opacity = built ? "1" : "";
    });
  };

  const cancelAllRafs = () => {
    activeRafs.current.forEach((id) => cancelAnimationFrame(id));
    activeRafs.current.clear();
  };

  const spawnRipple = (x: number, y: number, color: string, large = false) => {
    const id = seqRef.current++;
    setRipples((prev) => [...prev.slice(-10), { id, x, y, color, large }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  };

  const spawnGuideForEl = (
    el: HTMLElement | null,
    color = "#38BDF8",
    showDims = true
  ) => {
    const root = rootRef.current;
    if (!root || !el) return;
    const rr = root.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const id = seqRef.current++;
    setGuides((prev) => [
      ...prev.slice(-6),
      {
        id,
        x: Math.round(r.left - rr.left),
        y: Math.round(r.top - rr.top),
        w: Math.round(r.width),
        h: Math.round(r.height),
        color,
        showDims,
      },
    ]);
    window.setTimeout(() => {
      setGuides((prev) => prev.filter((item) => item.id !== id));
    }, 850);
  };

  const measureSlot = (
    attr: string,
    rx = 0.5,
    ry = 0.5
  ): { x: number; y: number; el: HTMLElement } | null => {
    const root = rootRef.current;
    if (!root) return null;
    const el = root.querySelector<HTMLElement>(`[data-drag-slot="${attr}"]`);
    if (!el) return null;
    const rr = root.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return {
      x: Math.round(r.left - rr.left + r.width * rx),
      y: Math.round(r.top - rr.top + r.height * ry),
      el,
    };
  };

  const measureRecycleBin = (): { x: number; y: number } => {
    const root = rootRef.current;
    const bin = binRef.current;
    if (root && bin) {
      const rr = root.getBoundingClientRect();
      const br = bin.getBoundingClientRect();
      if (br.width > 0) {
        return {
          x: Math.round(br.left - rr.left + br.width / 2),
          y: Math.round(br.top - rr.top + br.height * 0.36),
        };
      }
    }
    const w = root?.clientWidth ?? 1200;
    const scrollY = typeof window !== "undefined" ? window.scrollY : 0;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    return {
      x: Math.max(w - 58, 180),
      y: Math.round(scrollY + vh - 62),
    };
  };

  // Instant Finish / Reduced Motion / Animations Off handler
  useEffect(() => {
    if (prefersReducedMotion || !cursorsEnabled || instantFinishTick > 0) {
      cancelAllRafs();
      hideAllCursorsDom();
      resetAllDomDragEls(true);
      const timer = window.setTimeout(() => {
        onRevealAllFrames();
        onSetToolbarVisible(true);
        onSetPenDrawn(true);
        onSetSelectionFlash(false);
        onSetLeetcodeCount(dharamveerData.leetcode.totalSolved);
        onHighlightTarget(null);
        setGuides([]);
        setBinPhase("hidden");
        (
          ["hero", "experience", "projects", "skills", "contact"] as SectionId[]
        ).forEach((id) => builtSections.current.add(id));
      }, 0);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instantFinishTick, prefersReducedMotion, cursorsEnabled]);

  // Main Self-Building Engine
  useEffect(() => {
    if (!cursorsEnabled || prefersReducedMotion) return;

    cancelAllRafs();
    builtSections.current = new Set();
    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
    };

    // Animate a cursor point-to-point with optional clumsy detour curve
    const animateCursorPath = (
      agentId: string,
      pts: Array<{ x: number; y: number }>,
      durationMs: number,
      opts?: {
        tool?: CursorTool;
        fromScale?: number;
        toScale?: number;
        fromOpacity?: number;
        toOpacity?: number;
        spinDeg?: number;
        wobbleAmp?: number;
        trailColor?: string;
        onDone?: () => void;
      }
    ) => {
      const startTime = performance.now();
      const wobble = opts?.wobbleAmp ?? 14;
      const fromScale = opts?.fromScale ?? 1;
      const toScale = opts?.toScale ?? 1;
      const fromOp = opts?.fromOpacity ?? 1;
      const toOp = opts?.toOpacity ?? 1;
      const line = tetherLines.current[agentId];
      const originPt = pts[0];
      const endPt = pts[pts.length - 1];

      if (opts?.tool) applyCursorDom(agentId, { tool: opts.tool });

      const tick = (now: number) => {
        const rawT = clamp((now - startTime) / durationMs, 0, 1);
        const t = easeOutQuart(rawT);
        const pos = evalCatmullRom(pts, t);
        const rot =
          opts?.spinDeg !== undefined
            ? opts.spinDeg * rawT
            : Math.sin(rawT * Math.PI * 3.5) * wobble * (1 - rawT);

        applyCursorDom(agentId, {
          x: pos.x,
          y: pos.y,
          rotate: rot,
          scale: fromScale + (toScale - fromScale) * t,
          opacity: fromOp + (toOp - fromOp) * t,
          visible: true,
        });

        if (line && opts?.trailColor) {
          line.setAttribute("x1", String(Math.round(originPt.x)));
          line.setAttribute("y1", String(Math.round(originPt.y)));
          line.setAttribute("x2", String(Math.round(pos.x + 8)));
          line.setAttribute("y2", String(Math.round(pos.y + 8)));
          line.setAttribute("stroke", opts.trailColor);
          line.setAttribute("opacity", String((1 - rawT) * 0.55));
        }

        if (rawT < 1) {
          const rafId = requestAnimationFrame(tick);
          activeRafs.current.add(rafId);
        } else {
          if (line) line.setAttribute("opacity", "0");
          applyCursorDom(agentId, {
            x: endPt.x,
            y: endPt.y,
            rotate: 0,
            scale: toScale,
            opacity: toOp,
          });
          opts?.onDone?.();
        }
      };

      const rafId = requestAnimationFrame(tick);
      activeRafs.current.add(rafId);
    };

    /**
     * Drags ANY element [data-drag-el] from FAR OFF THE LEFT OR RIGHT DISPLAY
     * along a unique random meandering spline path, scaling speed gently with distance!
     */
    const dragFromOtherDisplay = (
      agentId: string,
      dragId: string,
      side: "left" | "right",
      color: string,
      opts?: { showGuide?: boolean; onLanded?: () => void }
    ) => {
      const root = rootRef.current;
      if (!root) return;
      const dragEl = root.querySelector<HTMLElement>(
        `[data-drag-el="${dragId}"]`
      );
      const slot = measureSlot(dragId, side === "left" ? 0.72 : 0.28, 0.25);

      if (!dragEl || !slot) {
        dragEl?.setAttribute("data-built", "true");
        opts?.onLanded?.();
        return;
      }

      const vw =
        typeof window !== "undefined" ? window.innerWidth : root.clientWidth;
      const isNarrow = vw < 768;

      // Off-monitor starting position ("from another display" on left or right)
      const offX = Math.round(
        vw * (isNarrow ? 0.92 : 0.95) + rand(isNarrow ? 60 : 180, isNarrow ? 150 : 420)
      );
      const startOffsetX = side === "left" ? -offX : offX;
      const startOffsetY = Math.round(
        rand(isNarrow ? -160 : -320, isNarrow ? 180 : 340)
      );

      // Build random meandering intermediate spline points (never a direct straight line!)
      const sign1 = Math.random() > 0.5 ? 1 : -1;
      const sign2 = -sign1;
      const swingY = isNarrow ? 110 : 230;
      const swingX = isNarrow ? 60 : 150;

      const relPts = [
        { x: startOffsetX, y: startOffsetY },
        {
          x: startOffsetX * 0.68 + rand(-swingX, swingX),
          y: startOffsetY * 0.45 + sign1 * rand(swingY * 0.5, swingY),
        },
        {
          x: startOffsetX * 0.3 + rand(-swingX * 0.8, swingX * 0.8),
          y: sign2 * rand(swingY * 0.45, swingY * 0.95),
        },
        // Clumsy slight overshoot right before snapping home!
        {
          x: (side === "left" ? 1 : -1) * rand(18, 42),
          y: rand(-26, 26),
        },
        { x: 0, y: 0 },
      ];

      // Distance-scaled speed: longer off-monitor drags travel brisker (not sluggish, not frantic)
      const dist = Math.hypot(startOffsetX, startOffsetY);
      const durationMs = Math.round(
        clamp(640 + Math.pow(dist, 0.68) * 4.1, 860, 1480)
      );

      const initialRot = (side === "left" ? -1 : 1) * rand(7, 15);
      const line = tetherLines.current[agentId];

      // Initialize staged card far off-display & put cursor on its leading edge
      dragEl.setAttribute("data-built", "true");
      dragEl.setAttribute("data-dragging", "true");
      dragEl.style.opacity = "1";
      dragEl.style.transform = `translate3d(${startOffsetX}px, ${startOffsetY}px, 0) rotate(${initialRot}deg) scale(0.86)`;

      applyCursorDom(agentId, {
        x: slot.x + startOffsetX,
        y: slot.y + startOffsetY,
        rotate: initialRot * 1.4,
        scale: 1,
        opacity: 1,
        tool: "grab",
        visible: true,
      });

      const startTime = performance.now();
      const tick = (now: number) => {
        const rawT = clamp((now - startTime) / durationMs, 0, 1);
        const t = easeOutQuart(rawT);
        const rel = evalCatmullRom(relPts, t);

        // Decaying clumsy wobble during drag
        const wobbleDeg =
          initialRot * (1 - t) +
          Math.sin(rawT * Math.PI * 3) * 6.5 * (1 - rawT);
        const scale = 0.86 + 0.14 * t;

        dragEl.style.transform = `translate3d(${rel.x.toFixed(
          1
        )}px, ${rel.y.toFixed(1)}px, 0) rotate(${wobbleDeg.toFixed(
          2
        )}deg) scale(${scale.toFixed(3)})`;

        const cursorX = slot.x + rel.x;
        const cursorY = slot.y + rel.y;
        applyCursorDom(agentId, {
          x: cursorX,
          y: cursorY,
          rotate: wobbleDeg * 1.35,
          scale: 1,
          opacity: 1,
          tool: "grab",
          visible: true,
        });

        if (line) {
          line.setAttribute("x1", String(Math.round(slot.x)));
          line.setAttribute("y1", String(Math.round(slot.y)));
          line.setAttribute("x2", String(Math.round(cursorX + 8)));
          line.setAttribute("y2", String(Math.round(cursorY + 8)));
          line.setAttribute("stroke", color);
          line.setAttribute("opacity", String((1 - rawT) * 0.45));
        }

        if (rawT < 1) {
          const rafId = requestAnimationFrame(tick);
          activeRafs.current.add(rafId);
        } else {
          if (line) line.setAttribute("opacity", "0");
          dragEl.style.transform = "";
          dragEl.removeAttribute("data-dragging");
          applyCursorDom(agentId, {
            x: slot.x,
            y: slot.y,
            rotate: 0,
            tool: "arrow",
          });
          spawnRipple(slot.x, slot.y, color, false);
          if (opts?.showGuide) spawnGuideForEl(slot.el, color, true);
          opts?.onLanded?.();
        }
      };

      const rafId = requestAnimationFrame(tick);
      activeRafs.current.add(rafId);
    };

    // Typing helper: moves cursor to slot (optional) and types character-by-character
    const runTyping = (
      id: string,
      fullText: string,
      charDelayMs: number,
      chunkSize = 1,
      onDone?: () => void
    ) => {
      let idx = 0;
      onTypePatch(id, "", true);

      const step = () => {
        idx = Math.min(fullText.length, idx + chunkSize);
        const done = idx >= fullText.length;
        onTypePatch(id, fullText.slice(0, idx), !done);
        if (!done) {
          after(charDelayMs, step);
        } else {
          onDone?.();
        }
      };
      after(charDelayMs, step);
    };

    // Clumsy scramble into Dark Recycle Bin -> Bin disappears!
    const sendCursorsToRecycleBin = (agentIds: string[], startDelayMs: number) => {
      after(startDelayMs, () => setBinPhase("open"));

      after(startDelayMs + 240, () => {
        setBinPhase("swallowing");
        const binPt = measureRecycleBin();

        agentIds.forEach((id, idx) => {
          const cur = cursorPoses.current[id];
          if (!cur?.visible) return;
          const detourX =
            binPt.x + (idx % 2 === 0 ? -1 : 1) * rand(38, 88);
          const detourY = binPt.y - rand(45, 95);

          after(idx * 45, () => {
            animateCursorPath(
              id,
              [
                { x: cur.x, y: cur.y },
                { x: detourX, y: detourY },
                { x: binPt.x, y: binPt.y },
              ],
              460,
              {
                tool: "arrow",
                fromScale: 1,
                toScale: 0.12,
                fromOpacity: 1,
                toOpacity: 0,
                spinDeg: idx % 2 === 0 ? 220 : -220,
                onDone: () => {
                  setBinPulseTick((t) => t + 1);
                  applyCursorDom(id, { visible: false, opacity: 0 });
                },
              }
            );
          });
        });
      });

      const swallowEnd = startDelayMs + 240 + agentIds.length * 45 + 540;
      after(swallowEnd, () => {
        setBinPhase("closing");
        hideAllCursorsDom();
      });

      after(swallowEnd + 420, () => {
        setBinPhase("hidden");
      });
    };

    // Reset all elements completely blank at run start
    after(15, () => {
      setBinPhase("hidden");
      onResetFrames();
      onResetTyped();
      onSetToolbarVisible(false);
      onSetPenDrawn(false);
      onSetSelectionFlash(false);
      onSetLeetcodeCount(0);
      resetAllDomDragEls(false);
      hideAllCursorsDom();

      const rootW = rootRef.current?.clientWidth ?? 1200;
      const cx = Math.round(rootW / 2);
      const cy = Math.round(
        typeof window !== "undefined" ? window.innerHeight * 0.43 : 340
      );

      // Solo cursor clumsily enters center from bottom-left
      animateCursorPath(
        SOLO_ORIGIN.id,
        [
          { x: cx - 220, y: cy + 200 },
          { x: cx - 60, y: cy - 50 },
          { x: cx + 38, y: cy + 26 },
          { x: cx, y: cy },
        ],
        680,
        {
          tool: "arrow",
          wobbleAmp: 20,
          onDone: () => {
            // ALL 8 CURSORS EMERGE FROM ONE POINT (cx, cy)!
            spawnRipple(cx, cy, "#38BDF8", true);
            spawnRipple(cx, cy, "#F472B6", true);

            const vw =
              typeof window !== "undefined" ? window.innerWidth : rootW;
            const ring = vw < 768 ? 95 : 175;

            dharamveerData.swarmAgents.forEach((a, idx) => {
              const angle =
                (idx / dharamveerData.swarmAgents.length) * Math.PI * 2 +
                (idx % 2 === 0 ? 0.2 : -0.2);
              const tx = clamp(
                Math.round(cx + Math.cos(angle) * ring),
                20,
                rootW - 32
              );
              const ty = Math.max(30, Math.round(cy + Math.sin(angle) * ring));

              after(idx * 25, () => {
                animateCursorPath(
                  a.id,
                  [
                    { x: cx, y: cy },
                    {
                      x: (cx + tx) / 2 + rand(-35, 35),
                      y: (cy + ty) / 2 + rand(-35, 35),
                    },
                    { x: tx, y: ty },
                  ],
                  440,
                  {
                    tool: a.tool,
                    fromScale: 0.2,
                    toScale: 1,
                    wobbleAmp: 22,
                    trailColor: a.color,
                  }
                );
              });
            });

            after(260, () => {
              applyCursorDom(SOLO_ORIGIN.id, { visible: false, opacity: 0 });
            });

            // STAGE 3: HERO SELF-BUILD (EVERY PIECE FROM OFF-DISPLAY LEFT & RIGHT + TYPING)
            after(480, () => {
              dragFromOtherDisplay("ada", "heroBadge", "left", "#FB7185");
              dragFromOtherDisplay("maya", "heroPhoto", "right", "#F472B6", {
                showGuide: true,
              });
              dragFromOtherDisplay("linus", "heroTitle", "left", "#38BDF8", {
                onLanded: () => {
                  runTyping(
                    "hero-college",
                    `${dharamveerData.profile.college} · ${dharamveerData.profile.rollId}`,
                    14,
                    3
                  );
                  runTyping(
                    "hero-name",
                    dharamveerData.profile.name,
                    48,
                    1,
                    () => {
                      const penSlot = measureSlot("hero-pen", 0.94, 0.5);
                      if (penSlot) {
                        const cur = cursorPoses.current.grace ?? {
                          x: cx,
                          y: cy,
                        };
                        animateCursorPath(
                          "grace",
                          [
                            { x: cur.x, y: cur.y },
                            { x: penSlot.x, y: penSlot.y },
                          ],
                          420,
                          { tool: "pen" }
                        );
                      }
                      onSetPenDrawn(true);
                    }
                  );
                },
              });
            });

            after(950, () => {
              dragFromOtherDisplay("hedy", "heroSummary", "left", "#22D3EE", {
                onLanded: () => {
                  runTyping(
                    "hero-role",
                    "Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder",
                    18,
                    2,
                    () => {
                      onSetSelectionFlash(true);
                      after(550, () => onSetSelectionFlash(false));
                    }
                  );
                  runTyping(
                    "hero-bio",
                    dharamveerData.profile.summary,
                    10,
                    5
                  );
                },
              });

              dragFromOtherDisplay("ken", "heroSpec", "right", "#FBBF24", {
                showGuide: true,
              });
            });

            after(1420, () => {
              dragFromOtherDisplay("ada", "heroCta", "left", "#FB7185");
              dragFromOtherDisplay("alan", "heroNote1", "left", "#34D399");
              dragFromOtherDisplay("tim", "heroNote2", "right", "#818CF8");
            });

            after(3350, () => {
              builtSections.current.add("hero");
              onRevealFrame("hero");
              onSetToolbarVisible(true);
              sendCursorsToRecycleBin(
                dharamveerData.swarmAgents.map((a) => a.id),
                120
              );
            });
          },
        }
      );
    });

    // SCROLL-TRIGGERED SELF-BUILDING FOR ALL LOWER SECTIONS
    const root = rootRef.current;
    let observer: IntersectionObserver | null = null;
    if (root && typeof IntersectionObserver !== "undefined") {
      const triggerSection = (secId: Exclude<SectionId, "hero">) => {
        if (builtSections.current.has(secId)) return;
        builtSections.current.add(secId);

        const secEl = root.querySelector<HTMLElement>(
          `[data-swarm-section="${secId}"]`
        );
        const rr = root.getBoundingClientRect();
        const r = secEl?.getBoundingClientRect();
        const sx = r ? Math.round(r.left - rr.left + r.width * 0.5) : 500;
        const sy = r ? Math.round(r.top - rr.top + Math.min(r.height * 0.35, 220)) : 800;

        // 1 cursor lands at section center -> bursts into workers -> drags everything from left & right displays!
        applyCursorDom(SOLO_ORIGIN.id, {
          x: sx,
          y: sy,
          scale: 1,
          opacity: 1,
          rotate: 0,
          tool: "arrow",
          visible: true,
        });
        spawnRipple(sx, sy, "#38BDF8", true);

        const spawnAndRun = (
          tasks: Array<{
            agent: string;
            dragId: string;
            side: "left" | "right";
            color: string;
            showGuide?: boolean;
            onLanded?: () => void;
          }>,
          onAllStarted?: () => void
        ) => {
          tasks.forEach((t) => {
            applyCursorDom(t.agent, {
              x: sx,
              y: sy,
              scale: 0.25,
              opacity: 0.95,
              rotate: 0,
              tool: "grab",
              visible: true,
            });
          });

          after(120, () => {
            applyCursorDom(SOLO_ORIGIN.id, { visible: false, opacity: 0 });
            tasks.forEach((t, idx) => {
              after(idx * 85, () => {
                dragFromOtherDisplay(t.agent, t.dragId, t.side, t.color, {
                  showGuide: t.showGuide,
                  onLanded: t.onLanded,
                });
              });
            });
            onAllStarted?.();

            const finishDelay = tasks.length * 85 + 1650;
            after(finishDelay, () => {
              onRevealFrame(secId);
              sendCursorsToRecycleBin(
                tasks.map((t) => t.agent),
                80
              );
            });
          });
        };

        if (secId === "experience") {
          spawnAndRun([
            {
              agent: "grace",
              dragId: "expHeader",
              side: "left",
              color: "#A78BFA",
              onLanded: () =>
                runTyping(
                  "exp-heading",
                  "Industry & Internship Experience",
                  18,
                  2
                ),
            },
            {
              agent: "ada",
              dragId: "exp0",
              side: "left",
              color: "#FB7185",
              showGuide: true,
              onLanded: () =>
                runTyping("exp-role-0", "Odoo Development Intern", 20, 2),
            },
            {
              agent: "linus",
              dragId: "exp1",
              side: "right",
              color: "#38BDF8",
              showGuide: true,
              onLanded: () =>
                runTyping("exp-role-1", "AI / NLP Domain Intern", 20, 2),
            },
          ]);
        } else if (secId === "projects") {
          spawnAndRun([
            {
              agent: "ken",
              dragId: "projHeader",
              side: "right",
              color: "#FBBF24",
              onLanded: () =>
                runTyping(
                  "proj-heading",
                  "Featured Engineering Projects",
                  18,
                  2
                ),
            },
            {
              agent: "maya",
              dragId: "proj0",
              side: "left",
              color: "#F472B6",
              showGuide: true,
              onLanded: () =>
                runTyping(
                  "proj-title-0",
                  dharamveerData.projects[0].name,
                  18,
                  2
                ),
            },
            {
              agent: "linus",
              dragId: "proj1",
              side: "right",
              color: "#38BDF8",
              showGuide: true,
              onLanded: () =>
                runTyping(
                  "proj-title-1",
                  dharamveerData.projects[1].name,
                  22,
                  1
                ),
            },
            {
              agent: "grace",
              dragId: "proj2",
              side: "left",
              color: "#A78BFA",
              onLanded: () =>
                runTyping(
                  "proj-title-2",
                  dharamveerData.projects[2].name,
                  22,
                  1
                ),
            },
            {
              agent: "alan",
              dragId: "proj3",
              side: "right",
              color: "#34D399",
              onLanded: () =>
                runTyping(
                  "proj-title-3",
                  dharamveerData.projects[3].name,
                  24,
                  1
                ),
            },
          ]);
        } else if (secId === "skills") {
          spawnAndRun([
            {
              agent: "ken",
              dragId: "skillLc",
              side: "left",
              color: "#FBBF24",
              showGuide: true,
              onLanded: () => {
                runTyping("skill-lc-title", "LeetCode DSA Progress", 18, 2);
                // Animate 0 -> 455 solved counter
                const target = dharamveerData.leetcode.totalSolved;
                const countStart = performance.now();
                const countDur = 900;
                const countTick = (now: number) => {
                  const p = clamp((now - countStart) / countDur, 0, 1);
                  onSetLeetcodeCount(Math.round(easeOutQuart(p) * target));
                  if (p < 1) {
                    const id = requestAnimationFrame(countTick);
                    activeRafs.current.add(id);
                  }
                };
                const id = requestAnimationFrame(countTick);
                activeRafs.current.add(id);
              },
            },
            {
              agent: "hedy",
              dragId: "skillStack0",
              side: "right",
              color: "#22D3EE",
            },
            {
              agent: "ada",
              dragId: "skillStack1",
              side: "right",
              color: "#FB7185",
            },
            {
              agent: "tim",
              dragId: "skillStack2",
              side: "right",
              color: "#818CF8",
            },
            {
              agent: "maya",
              dragId: "skillEdu",
              side: "left",
              color: "#F472B6",
              onLanded: () =>
                runTyping(
                  "skill-edu-degree",
                  dharamveerData.profile.degree,
                  16,
                  2
                ),
            },
          ]);
        } else if (secId === "contact") {
          spawnAndRun([
            {
              agent: "maya",
              dragId: "contactInfo",
              side: "left",
              color: "#F472B6",
              showGuide: true,
              onLanded: () =>
                runTyping(
                  "contact-heading",
                  "Open to AI/ML, Backend & SWE Internships.",
                  16,
                  2
                ),
            },
            {
              agent: "linus",
              dragId: "contactForm",
              side: "right",
              color: "#38BDF8",
              showGuide: true,
            },
          ]);
        }
      };

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const secId = entry.target.getAttribute(
              "data-swarm-section"
            ) as SectionId | null;
            if (secId && secId !== "hero") {
              triggerSection(secId);
            }
          });
        },
        { threshold: 0.06, rootMargin: "90px 0px" }
      );

      (["experience", "projects", "skills", "contact"] as SectionId[]).forEach(
        (id) => {
          const el = root.querySelector(`[data-swarm-section="${id}"]`);
          if (el) observer?.observe(el);
        }
      );
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      cancelAllRafs();
      observer?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildRunId, cursorsEnabled, prefersReducedMotion]);

  const allCursorEntities = [SOLO_ORIGIN, ...dharamveerData.swarmAgents];

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      >
        {/* Dashed Tether Lines & Alignment Guides */}
        <svg
          ref={tetherSvgRef}
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          {allCursorEntities.map((c) => (
            <line
              key={c.id}
              ref={(el) => {
                tetherLines.current[c.id] = el;
              }}
              x1="0"
              y1="0"
              x2="0"
              y2="0"
              stroke={c.color}
              strokeWidth="1.6"
              strokeDasharray="5 5"
              opacity="0"
            />
          ))}

          {guides.map((g) => (
            <g key={g.id}>
              <line
                x1={g.x}
                y1={Math.max(0, g.y - 40)}
                x2={g.x}
                y2={g.y + g.h + 24}
                stroke={g.color}
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.5"
              />
              <line
                x1={Math.max(0, g.x - 40)}
                y1={g.y}
                x2={g.x + g.w + 24}
                y2={g.y}
                stroke={g.color}
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.5"
              />
              <rect
                x={g.x}
                y={g.y}
                width={g.w}
                height={g.h}
                rx="12"
                fill="none"
                stroke={g.color}
                strokeWidth="1.5"
              />
              {g.showDims && (
                <>
                  <rect
                    x={Math.max(12, g.x + g.w / 2 - 34)}
                    y={g.y + g.h + 4}
                    width="68"
                    height="18"
                    rx="4"
                    fill={g.color}
                  />
                  <text
                    x={Math.max(46, g.x + g.w / 2)}
                    y={g.y + g.h + 17}
                    fill="#07090D"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="monospace"
                    textAnchor="middle"
                  >
                    {g.w}×{g.h}
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        {/* Burst & Drop Ripples */}
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              initial={{ opacity: 0.9, scale: 0.2 }}
              animate={{ opacity: 0, scale: r.large ? 5.2 : 2.6 }}
              exit={{ opacity: 0 }}
              transition={{ duration: r.large ? 0.85 : 0.6, ease: "easeOut" }}
              style={{
                left: r.x - 16,
                top: r.y - 16,
                borderColor: r.color,
              }}
              className="absolute h-8 w-8 rounded-full border-2"
            />
          ))}
        </AnimatePresence>

        {/* Direct-DOM 60fps Luminous Cursors */}
        {cursorsEnabled &&
          !prefersReducedMotion &&
          allCursorEntities.map((agent) => (
            <div
              key={agent.id}
              ref={(el) => {
                cursorRefs.current[agent.id] = el;
              }}
              style={{ opacity: 0, transform: "translate3d(-100px, -100px, 0)" }}
              className="absolute top-0 left-0 will-change-transform"
            >
              <SwarmCursorIconSet
                color={agent.color}
                registerTool={(tool, el) => {
                  if (!cursorToolEls.current[agent.id]) {
                    cursorToolEls.current[agent.id] = {
                      arrow: null,
                      grab: null,
                      cross: null,
                      ibeam: null,
                      pen: null,
                    };
                  }
                  cursorToolEls.current[agent.id][tool] = el;
                }}
              />
            </div>
          ))}
      </div>

      {/* Dark Glass Recycle Bin Finale */}
      <AnimatePresence>
        {binPhase !== "hidden" && (
          <motion.div
            ref={binRef}
            data-recycle-bin
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.35, y: 24 }}
            animate={
              binPhase === "closing"
                ? { opacity: 0, scale: 0.2, y: 18 }
                : {
                    opacity: 1,
                    scale: binPulseTick > 0 ? [1, 1.15, 0.95, 1] : 1,
                    rotate: binPulseTick > 0 ? [0, -7, 6, 0] : 0,
                    y: 0,
                  }
            }
            exit={{ opacity: 0, scale: 0.2, y: 18 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className="pointer-events-none fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-50 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-sky-400/35 bg-[#111622]/95 shadow-[0_0_32px_rgba(56,189,248,0.22)] backdrop-blur-md"
          >
            <RecycleBinIcon
              lidOpen={binPhase === "open" || binPhase === "swallowing"}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function RecycleBinIcon({ lidOpen }: { lidOpen: boolean }) {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
      <motion.g
        animate={
          lidOpen
            ? { rotate: -28, y: -3, x: -2 }
            : { rotate: 0, y: 0, x: 0 }
        }
        transition={{ type: "spring", stiffness: 320, damping: 16 }}
        style={{ originX: "9px", originY: "11px" }}
      >
        <path
          d="M14 7.5C14 6.67 14.67 6 15.5 6H20.5C21.33 6 22 6.67 22 7.5V9.5H14V7.5Z"
          stroke="#F8FAFC"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M8 9.5H28"
          stroke="#F8FAFC"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </motion.g>

      <path
        d="M10.5 11.5H25.5L24.1 27.6C23.98 28.95 22.85 30 21.5 30H14.5C13.15 30 12.02 28.95 11.9 27.6L10.5 11.5Z"
        fill="#1E293B"
        stroke="#F8FAFC"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M15 16V25M18 16V25M21 16V25"
        stroke="#38BDF8"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SwarmCursorIconSet({
  color,
  registerTool,
}: {
  color: string;
  registerTool: (tool: CursorTool, el: SVGElement | null) => void;
}) {
  const glow = { filter: `drop-shadow(0 0 7px ${color}77)` };

  return (
    <div className="relative h-6 w-6">
      <svg
        ref={(el) => registerTool("arrow", el)}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={glow}
      >
        <path
          d="M4.6 3.9C4.2 3.1 4.9 2.4 5.7 2.8L20.6 9.4C21.5 9.8 21.4 11.1 20.4 11.3L13.9 12.9C13.4 13 13 13.4 12.9 13.9L11.3 20.4C11.1 21.4 9.8 21.5 9.4 20.6L4.6 3.9Z"
          fill={color}
          stroke="#07090D"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        ref={(el) => registerTool("grab", el)}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={{ ...glow, display: "none" }}
      >
        <path
          d="M9 11.5V6.5a1.2 1.2 0 0 1 2.4 0v4m0-2.5V5.5a1.2 1.2 0 0 1 2.4 0V11m0-2.2V6.8a1.2 1.2 0 0 1 2.4 0v5.7m0-3.2a1.2 1.2 0 0 1 2.3.5v4.4a5.2 5.2 0 0 1-5.2 5.3h-1.2a4.6 4.6 0 0 1-4-2.3l-1.9-3.2a1.2 1.2 0 0 1 2-1.3L9 14"
          fill="#0B0F17"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        ref={(el) => registerTool("cross", el)}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={{ ...glow, display: "none" }}
      >
        <path
          d="M12 3V21M3 12H21"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle
          cx="12"
          cy="12"
          r="2.4"
          fill="#07090D"
          stroke={color}
          strokeWidth="1.7"
        />
      </svg>
      <svg
        ref={(el) => registerTool("ibeam", el)}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={{ ...glow, display: "none" }}
      >
        <path
          d="M8 4H16M8 20H16M12 4V20"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <svg
        ref={(el) => registerTool("pen", el)}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={{ ...glow, display: "none" }}
      >
        <path
          d="M4 20L8.2 18.8L19 8L16 5L5.2 15.8L4 20Z"
          fill={color}
          stroke="#07090D"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
