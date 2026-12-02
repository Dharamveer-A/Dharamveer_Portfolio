"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { dharamveerData } from "@/data/portfolio";
import type { CursorHighlightEvent, SectionId } from "./SwarmContext";

type BinPhase = "hidden" | "open" | "swallowing" | "closing";

interface CursorDomPose {
  x: number;
  y: number;
  scale: number;
  opacity: number;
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

const ARROW_SWARM = [
  ...dharamveerData.swarmAgents.map((a) => ({ id: a.id, color: a.color })),
  { id: "zoe", color: "#F97316" },
  { id: "kai", color: "#2DD4BF" },
];

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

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

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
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

  const cursorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cursorPoses = useRef<Record<string, CursorDomPose>>({});
  const tetherLines = useRef<Record<string, SVGLineElement | null>>({});
  const binRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(1);
  const activeRafs = useRef<Set<number>>(new Set());
  const builtSections = useRef<Set<SectionId>>(new Set());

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
      scale: 1,
      opacity: 0,
      visible: false,
    };
    const next = { ...cur, ...pose };
    cursorPoses.current[id] = next;

    const el = cursorRefs.current[id];
    if (!el) return;
    el.style.opacity = next.visible ? String(next.opacity) : "0";
    el.style.transform = `translate3d(${Math.round(next.x)}px, ${Math.round(
      next.y
    )}px, 0) scale(${next.scale.toFixed(2)})`;
  };

  const hideAllCursorsDom = () => {
    [SOLO_ORIGIN.id, ...ARROW_SWARM.map((a) => a.id)].forEach((id) => {
      applyCursorDom(id, { visible: false, opacity: 0, scale: 0.25 });
      const line = tetherLines.current[id];
      if (line) line.setAttribute("opacity", "0");
    });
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
    setRipples((prev) => [...prev.slice(-12), { id, x, y, color, large }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 900);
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
    if (r.width === 0 || r.height === 0) return;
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
    if (r.width === 0 || r.height === 0) return null;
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

  useEffect(() => {
    if (!cursorsEnabled || prefersReducedMotion) return;

    cancelAllRafs();
    builtSections.current = new Set();
    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
    };

    const animateArrowPath = (
      agentId: string,
      pts: Array<{ x: number; y: number }>,
      durationMs: number,
      opts?: {
        fromScale?: number;
        toScale?: number;
        fromOpacity?: number;
        toOpacity?: number;
        trailColor?: string;
        onDone?: () => void;
      }
    ) => {
      const startTime = performance.now();
      const fromScale = opts?.fromScale ?? 1;
      const toScale = opts?.toScale ?? 1;
      const fromOp = opts?.fromOpacity ?? 1;
      const toOp = opts?.toOpacity ?? 1;
      const line = tetherLines.current[agentId];
      const originPt = pts[0];
      const endPt = pts[pts.length - 1];

      const tick = (now: number) => {
        const rawT = clamp((now - startTime) / durationMs, 0, 1);
        const t = easeOutCubic(rawT);
        const pos = evalCatmullRom(pts, t);

        applyCursorDom(agentId, {
          x: pos.x,
          y: pos.y,
          scale: fromScale + (toScale - fromScale) * t,
          opacity: fromOp + (toOp - fromOp) * t,
          visible: true,
        });

        if (line && opts?.trailColor) {
          line.setAttribute("x1", String(Math.round(originPt.x)));
          line.setAttribute("y1", String(Math.round(originPt.y)));
          line.setAttribute("x2", String(Math.round(pos.x + 5)));
          line.setAttribute("y2", String(Math.round(pos.y + 5)));
          line.setAttribute("stroke", opts.trailColor);
          line.setAttribute("opacity", String((1 - rawT) * 0.45));
        }

        if (rawT < 1) {
          const rafId = requestAnimationFrame(tick);
          activeRafs.current.add(rafId);
        } else {
          if (line) line.setAttribute("opacity", "0");
          applyCursorDom(agentId, {
            x: endPt.x,
            y: endPt.y,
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
     * Exact 2-phase fetch & drag path:
     * Phase A (arrow travels empty-handed):
     *   current position -> goes UP -> goes to RIGHT/LEFT end of screen to get the element
     * Phase B (arrow drags the element back):
     *   screen end -> drags DOWN -> drags LEFT/RIGHT across -> settles at respective position (0, 0)
     */
    const fetchAndDragElement = (
      agentId: string,
      dragId: string,
      side: "left" | "right",
      color: string,
      opts?: {
        isNavbar?: boolean;
        showGuide?: boolean;
        onLanded?: () => void;
      }
    ) => {
      const root = rootRef.current;
      if (!root) return;
      const dragEl = root.querySelector<HTMLElement>(
        `[data-drag-el="${dragId}"]`
      );
      const slot = measureSlot(dragId, side === "left" ? 0.72 : 0.28, 0.3);

      if (!dragEl || !slot) {
        dragEl?.setAttribute("data-built", "true");
        opts?.onLanded?.();
        return;
      }

      const vw =
        typeof window !== "undefined" ? window.innerWidth : root.clientWidth;
      const rootW = root.clientWidth || vw;
      const isNarrow = vw < 768;

      // Off-screen pickup coordinates at the far left or right end of the display
      const offX = Math.round(
        vw * (isNarrow ? 0.94 : 1.02) +
          rand(isNarrow ? 60 : 180, isNarrow ? 140 : 420)
      );
      const startOffsetX = side === "left" ? -offX : offX;
      const startOffsetY = opts?.isNavbar
        ? Math.round(rand(-30, 50))
        : Math.round(rand(isNarrow ? -120 : -220, isNarrow ? 60 : 80));

      const pickupAbsX = slot.x + startOffsetX;
      const pickupAbsY = slot.y + startOffsetY;

      // PHASE A: From current scattered spot -> UP -> across toward RIGHT/LEFT end -> Screen End
      const cur = cursorPoses.current[agentId] ?? { x: rootW / 2, y: 300 };
      const goUpY = Math.max(
        18,
        Math.min(cur.y, pickupAbsY) - rand(isNarrow ? 90 : 150, isNarrow ? 170 : 280)
      );
      const outDir = side === "right" ? 1 : -1;
      const midOutX = clamp(
        cur.x + outDir * rand(isNarrow ? 120 : 260, isNarrow ? 210 : 460),
        20,
        rootW - 20
      );
      const screenEndX = side === "right" ? rootW + 24 : -24;

      const approachPts = [
        { x: cur.x, y: cur.y },
        { x: (cur.x + midOutX) * 0.5, y: goUpY },
        { x: midOutX, y: goUpY + rand(-25, 45) },
        { x: screenEndX, y: Math.max(24, pickupAbsY) },
        { x: pickupAbsX, y: pickupAbsY },
      ];

      // Slightly decreased speed for smooth visual clarity
      const approachDist = Math.hypot(pickupAbsX - cur.x, pickupAbsY - cur.y);
      const approachDurMs = Math.round(
        clamp(560 + Math.pow(approachDist, 0.65) * 4.4, 720, 1080)
      );

      animateArrowPath(agentId, approachPts, approachDurMs, {
        onDone: () => {
          // PHASE B: Grabbed element at screen end -> drags DOWN -> drags LEFT/RIGHT -> lands at (0, 0)
          const downSwingY = opts?.isNavbar
            ? rand(110, 190)
            : rand(isNarrow ? 170 : 250, isNarrow ? 270 : 410);
          const sweepAcrossX =
            (side === "right" ? -1 : 1) *
            rand(isNarrow ? 75 : 170, isNarrow ? 145 : 320);

          const relDragPts = [
            { x: startOffsetX, y: startOffsetY },
            // Drag DOWN first from the screen end
            {
              x: startOffsetX * 0.58,
              y: downSwingY,
            },
            // Drag LEFT (when coming from right) or RIGHT (when coming from left) past target
            {
              x: sweepAcrossX,
              y: downSwingY * 0.45,
            },
            // Up into respective position
            { x: 0, y: 0 },
          ];

          // Slightly slower, distance-scaled carry duration
          const dragDist = Math.hypot(startOffsetX, startOffsetY);
          const dragDurMs = Math.round(
            clamp(940 + Math.pow(dragDist, 0.68) * 5.2, 1180, 1820)
          );

          const line = tetherLines.current[agentId];
          dragEl.setAttribute("data-built", "true");
          dragEl.setAttribute("data-dragging", "true");
          dragEl.style.opacity = "1";
          dragEl.style.transform = `translate3d(${startOffsetX}px, ${startOffsetY}px, 0) scale(0.92)`;

          const dragStartTime = performance.now();
          const dragTick = (now: number) => {
            const rawT = clamp((now - dragStartTime) / dragDurMs, 0, 1);
            const t = easeInOutQuad(rawT);
            const rel = evalCatmullRom(relDragPts, t);
            const scale = 0.92 + 0.08 * t;

            dragEl.style.transform = `translate3d(${rel.x.toFixed(
              1
            )}px, ${rel.y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;

            const cursorX = slot.x + rel.x;
            const cursorY = slot.y + rel.y;
            applyCursorDom(agentId, {
              x: cursorX,
              y: cursorY,
              scale: 1,
              opacity: 1,
              visible: true,
            });

            if (line) {
              line.setAttribute("x1", String(Math.round(slot.x)));
              line.setAttribute("y1", String(Math.round(slot.y)));
              line.setAttribute("x2", String(Math.round(cursorX + 5)));
              line.setAttribute("y2", String(Math.round(cursorY + 5)));
              line.setAttribute("stroke", color);
              line.setAttribute("opacity", String((1 - rawT) * 0.42));
            }

            if (rawT < 1) {
              const rafId = requestAnimationFrame(dragTick);
              activeRafs.current.add(rafId);
            } else {
              if (line) line.setAttribute("opacity", "0");
              dragEl.style.transform = "";
              dragEl.removeAttribute("data-dragging");
              applyCursorDom(agentId, { x: slot.x, y: slot.y });
              spawnRipple(slot.x, slot.y, color, false);
              if (opts?.showGuide) spawnGuideForEl(slot.el, color, true);
              opts?.onLanded?.();
            }
          };

          const rafId = requestAnimationFrame(dragTick);
          activeRafs.current.add(rafId);
        },
      });
    };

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

    const sendArrowsToBin = (agentIds: string[], startDelayMs: number) => {
      after(startDelayMs, () => setBinPhase("open"));

      after(startDelayMs + 240, () => {
        setBinPhase("swallowing");
        const binPt = measureRecycleBin();

        agentIds.forEach((id, idx) => {
          const cur = cursorPoses.current[id];
          if (!cur?.visible) return;

          const crossMidX =
            binPt.x + (idx % 2 === 0 ? -190 : -80) - (idx % 3) * 45;
          const crossMidY = binPt.y - 150 - (idx % 3) * 55;
          const crossBounceX = binPt.x + (idx % 2 === 0 ? 40 : -65);
          const crossBounceY = binPt.y - 55;

          after(idx * 35, () => {
            animateArrowPath(
              id,
              [
                { x: cur.x, y: cur.y },
                { x: crossMidX, y: crossMidY },
                { x: crossBounceX, y: crossBounceY },
                { x: binPt.x, y: binPt.y },
              ],
              620,
              {
                fromScale: 1,
                toScale: 0.12,
                fromOpacity: 1,
                toOpacity: 0,
                onDone: () => {
                  setBinPulseTick((t) => t + 1);
                  applyCursorDom(id, { visible: false, opacity: 0 });
                },
              }
            );
          });
        });
      });

      const swallowEnd = startDelayMs + 240 + agentIds.length * 35 + 680;
      after(swallowEnd, () => {
        setBinPhase("closing");
        hideAllCursorsDom();
      });

      after(swallowEnd + 420, () => {
        setBinPhase("hidden");
      });
    };

    // STAGE 0: ENTIRE PAGE BLANK -> 1 SINGLE ARROW ENTERS CENTER -> ALL 10 ARROWS BORN NON-UNIFORMLY!
    after(20, () => {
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
        typeof window !== "undefined" ? window.innerHeight * 0.44 : 340
      );

      // 1 solo arrow glides up & diagonally to dead center
      animateArrowPath(
        SOLO_ORIGIN.id,
        [
          { x: cx - 260, y: cy + 210 },
          { x: cx - 75, y: cy - 110 },
          { x: cx + 65, y: cy + 75 },
          { x: cx, y: cy },
        ],
        740,
        {
          onDone: () => {
            after(180, () => {
              spawnRipple(cx, cy, "#38BDF8", true);
              spawnRipple(cx, cy, "#F472B6", true);
              applyCursorDom(SOLO_ORIGIN.id, { visible: false, opacity: 0 });

              const vw =
                typeof window !== "undefined" ? window.innerWidth : rootW;
              const isNarrow = vw < 768;

              // NON-UNIFORM scatter: all 10 arrows born at once from (cx, cy), going randomly here & there!
              const baseAngles = [
                -2.6, -1.95, -1.15, -0.45, 0.25, 0.95, 1.65, 2.35, -2.95, 0.55,
              ];

              ARROW_SWARM.forEach((a, idx) => {
                const angle = baseAngles[idx] + rand(-0.35, 0.35);
                const radius = rand(
                  isNarrow ? 65 : 95,
                  isNarrow ? 155 : 330
                );
                const tx = clamp(
                  Math.round(cx + Math.cos(angle) * radius),
                  22,
                  rootW - 28
                );
                const ty = Math.max(
                  28,
                  Math.round(cy + Math.sin(angle) * radius * rand(0.75, 1.25))
                );
                const midJitterX = (cx + tx) / 2 + rand(-75, 75);
                const midJitterY = (cy + ty) / 2 + rand(-85, 85);

                animateArrowPath(
                  a.id,
                  [
                    { x: cx, y: cy },
                    { x: midJitterX, y: midJitterY },
                    { x: tx, y: ty },
                  ],
                  Math.round(rand(420, 620)),
                  {
                    fromScale: 0.2,
                    toScale: 1,
                    trailColor: a.color,
                  }
                );
              });

              // STAGE 3: Arrows hover to screen ends (up -> right/left -> end) and drag elements (down -> across -> slot)
              after(660, () => {
                // Entire Navigation Bar
                fetchAndDragElement("zoe", "navBrand", "left", "#F97316", {
                  isNavbar: true,
                });
                fetchAndDragElement("kai", "navLinks", "right", "#2DD4BF", {
                  isNavbar: true,
                });
                fetchAndDragElement("ken", "navActions", "right", "#FBBF24", {
                  isNavbar: true,
                  onLanded: () => onSetToolbarVisible(true),
                });

                // Hero primary elements
                fetchAndDragElement("ada", "heroBadge", "left", "#FB7185");
                fetchAndDragElement("maya", "heroPhoto", "right", "#F472B6", {
                  showGuide: true,
                });
                fetchAndDragElement("linus", "heroTitle", "left", "#38BDF8", {
                  onLanded: () => {
                    runTyping(
                      "hero-college",
                      `${dharamveerData.profile.college} · ${dharamveerData.profile.rollId}`,
                      16,
                      3
                    );
                    runTyping(
                      "hero-name",
                      dharamveerData.profile.name,
                      50,
                      1,
                      () => {
                        const penSlot = measureSlot("hero-pen", 0.94, 0.5);
                        if (penSlot) {
                          const cur = cursorPoses.current.zoe ?? {
                            x: cx,
                            y: cy,
                          };
                          animateArrowPath(
                            "zoe",
                            [
                              { x: cur.x, y: cur.y },
                              { x: penSlot.x, y: penSlot.y - 60 },
                              { x: penSlot.x, y: penSlot.y },
                            ],
                            420
                          );
                        }
                        onSetPenDrawn(true);
                      }
                    );
                  },
                });
              });

              after(1150, () => {
                fetchAndDragElement("hedy", "heroSummary", "left", "#22D3EE", {
                  onLanded: () => {
                    runTyping(
                      "hero-role",
                      "Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder",
                      18,
                      2,
                      () => {
                        onSetSelectionFlash(true);
                        after(520, () => onSetSelectionFlash(false));
                      }
                    );
                    runTyping(
                      "hero-bio",
                      dharamveerData.profile.summary,
                      12,
                      5
                    );
                  },
                });

                fetchAndDragElement("tim", "heroSpec", "right", "#818CF8", {
                  showGuide: true,
                });
              });

              after(1580, () => {
                fetchAndDragElement("alan", "heroNote1", "left", "#34D399");
                fetchAndDragElement("grace", "heroNote2", "right", "#A78BFA");
              });

              after(3150, () => {
                fetchAndDragElement("ada", "heroCta", "left", "#FB7185");
              });

              after(5850, () => {
                builtSections.current.add("hero");
                onRevealFrame("hero");
                onSetToolbarVisible(true);
                sendArrowsToBin(
                  ARROW_SWARM.map((a) => a.id),
                  140
                );
              });
            });
          },
        }
      );
    });

    // SCROLL-TRIGGERED SELF-BUILDING FOR LOWER SECTIONS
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
        const sy = r
          ? Math.round(r.top - rr.top + Math.min(r.height * 0.35, 220))
          : 800;

        applyCursorDom(SOLO_ORIGIN.id, {
          x: sx,
          y: sy,
          scale: 1,
          opacity: 1,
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
          }>
        ) => {
          // Non-uniform birth scatter from section center before heading to screen ends
          tasks.forEach((t, idx) => {
            const ang = idx * 1.45 + rand(-0.4, 0.4);
            const dist = rand(65, 165);
            animateArrowPath(
              t.agent,
              [
                { x: sx, y: sy },
                {
                  x: sx + Math.cos(ang) * dist,
                  y: sy + Math.sin(ang) * dist,
                },
              ],
              360,
              { fromScale: 0.25, toScale: 1 }
            );
          });

          after(400, () => {
            applyCursorDom(SOLO_ORIGIN.id, { visible: false, opacity: 0 });
            tasks.forEach((t, idx) => {
              after(idx * 100, () => {
                fetchAndDragElement(t.agent, t.dragId, t.side, t.color, {
                  showGuide: t.showGuide,
                  onLanded: t.onLanded,
                });
              });
            });

            const finishDelay = tasks.length * 100 + 2750;
            after(finishDelay, () => {
              onRevealFrame(secId);
              sendArrowsToBin(
                tasks.map((t) => t.agent),
                100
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
                const target = dharamveerData.leetcode.totalSolved;
                const countStart = performance.now();
                const countDur = 950;
                const countTick = (now: number) => {
                  const p = clamp((now - countStart) / countDur, 0, 1);
                  onSetLeetcodeCount(Math.round(easeOutCubic(p) * target));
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

  const allCursorEntities = [SOLO_ORIGIN, ...ARROW_SWARM];

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      >
        <svg className="absolute inset-0 h-full w-full overflow-visible">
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
              strokeWidth="1.5"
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

        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              initial={{ opacity: 0.9, scale: 0.2 }}
              animate={{ opacity: 0, scale: r.large ? 5.2 : 2.6 }}
              exit={{ opacity: 0 }}
              transition={{ duration: r.large ? 0.8 : 0.55, ease: "easeOut" }}
              style={{
                left: r.x - 16,
                top: r.y - 16,
                borderColor: r.color,
              }}
              className="absolute h-8 w-8 rounded-full border-2"
            />
          ))}
        </AnimatePresence>

        {/* Crisp Upright Luminous Pointer Arrows */}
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
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                style={{ filter: `drop-shadow(0 0 7px ${agent.color}88)` }}
              >
                <path
                  d="M4.6 3.9C4.2 3.1 4.9 2.4 5.7 2.8L20.6 9.4C21.5 9.8 21.4 11.1 20.4 11.3L13.9 12.9C13.4 13 13 13.4 12.9 13.9L11.3 20.4C11.1 21.4 9.8 21.5 9.4 20.6L4.6 3.9Z"
                  fill={agent.color}
                  stroke="#07090D"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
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
                    scale: binPulseTick > 0 ? [1, 1.12, 1] : 1,
                    y: 0,
                  }
            }
            exit={{ opacity: 0, scale: 0.2, y: 18 }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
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
            ? { rotate: -26, y: -3, x: -2 }
            : { rotate: 0, y: 0, x: 0 }
        }
        transition={{ type: "spring", stiffness: 320, damping: 18 }}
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
