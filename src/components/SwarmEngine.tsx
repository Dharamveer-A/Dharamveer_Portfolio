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
  onSwarmComplete?: () => void;
}

const SOLO_ORIGIN = { id: "origin", color: "#38BDF8" };

const ARROW_SWARM = [
  ...dharamveerData.swarmAgents.map((a) => ({ id: a.id, color: a.color })),
  { id: "zoe", color: "#F97316" },
  { id: "kai", color: "#2DD4BF" },
];

const SVG_NS = "http://www.w3.org/2000/svg";
const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

interface Point2D {
  x: number;
  y: number;
}

/**
 * Converts waypoints into strictly horizontal (left/right) & vertical (up/down)
 * staircase legs so cursors and footstep paths never cut diagonally across the screen.
 */
function buildOrthogonalPath(
  waypoints: Point2D[],
  horizontalFirst = false
): Point2D[] {
  if (waypoints.length <= 1) return waypoints;
  const out: Point2D[] = [
    { x: Math.round(waypoints[0].x), y: Math.round(waypoints[0].y) },
  ];
  let horiz = horizontalFirst;

  for (let i = 1; i < waypoints.length; i++) {
    const prev = out[out.length - 1];
    const next = {
      x: Math.round(waypoints[i].x),
      y: Math.round(waypoints[i].y),
    };
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;

    if (dx === 0 && dy === 0) continue;

    if (dx !== 0 && dy !== 0) {
      if (Math.abs(dx) > 220 && Math.abs(dy) > 220) {
        const midX = Math.round(prev.x + dx * (horiz ? 0.56 : 0.42));
        const midY = Math.round(prev.y + dy * (horiz ? 0.42 : 0.58));
        if (horiz) {
          out.push({ x: midX, y: prev.y });
          out.push({ x: midX, y: midY });
          out.push({ x: next.x, y: midY });
        } else {
          out.push({ x: prev.x, y: midY });
          out.push({ x: midX, y: midY });
          out.push({ x: midX, y: next.y });
        }
      } else if (horiz) {
        out.push({ x: next.x, y: prev.y });
      } else {
        out.push({ x: prev.x, y: next.y });
      }
      horiz = !horiz;
    }
    out.push(next);
  }
  return out;
}

/**
 * Evaluates a point and exact SVG prefix path along an orthogonal Up/Down/Left/Right
 * polyline so 90-degree corners are preserved cleanly in footstep trails.
 */
function computeOrthoPrefix(
  pts: Point2D[],
  t: number,
  offsetX = 5,
  offsetY = 5
): { pos: Point2D; prefixCmds: string[] } {
  if (pts.length === 0) {
    return { pos: { x: 0, y: 0 }, prefixCmds: [] };
  }
  if (pts.length === 1) {
    return {
      pos: pts[0],
      prefixCmds: [
        `M ${Math.round(pts[0].x + offsetX)} ${Math.round(pts[0].y + offsetY)}`,
      ],
    };
  }

  const cumLen: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total +=
      Math.abs(pts[i].x - pts[i - 1].x) + Math.abs(pts[i].y - pts[i - 1].y);
    cumLen.push(total);
  }

  const cmds: string[] = [
    `M ${Math.round(pts[0].x + offsetX)} ${Math.round(pts[0].y + offsetY)}`,
  ];
  if (total === 0) {
    return { pos: pts[pts.length - 1], prefixCmds: cmds };
  }

  const target = clamp(t, 0, 1) * total;
  for (let i = 1; i < pts.length; i++) {
    if (target >= cumLen[i]) {
      cmds.push(
        `L ${Math.round(pts[i].x + offsetX)} ${Math.round(pts[i].y + offsetY)}`
      );
      if (i === pts.length - 1) {
        return { pos: pts[i], prefixCmds: cmds };
      }
    } else {
      const segLen = cumLen[i] - cumLen[i - 1];
      const localT =
        segLen > 0 ? clamp((target - cumLen[i - 1]) / segLen, 0, 1) : 1;
      const px = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * localT;
      const py = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * localT;
      cmds.push(`L ${Math.round(px + offsetX)} ${Math.round(py + offsetY)}`);
      return { pos: { x: px, y: py }, prefixCmds: cmds };
    }
  }
  return { pos: pts[pts.length - 1], prefixCmds: cmds };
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
  onSwarmComplete,
}: SwarmEngineProps) {
  const prefersReducedMotion = useReducedMotion();
  const [guides, setGuides] = useState<GuideRect[]>([]);
  const [ripples, setRipples] = useState<PingRipple[]>([]);
  const [binPhase, setBinPhase] = useState<BinPhase>("hidden");
  const [binPulseTick, setBinPulseTick] = useState(0);

  const cursorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cursorPoses = useRef<Record<string, CursorDomPose>>({});
  const footstepGroupRef = useRef<SVGGElement | null>(null);
  const binRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(1);
  const activeRafs = useRef<Set<number>>(new Set());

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
    });
  };

  const clearFootsteps = () => {
    if (footstepGroupRef.current) {
      footstepGroupRef.current.innerHTML = "";
    }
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
    }, 800);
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
      clearFootsteps();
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
        onSwarmComplete?.();
      }, 0);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instantFinishTick, prefersReducedMotion, cursorsEnabled]);

  useEffect(() => {
    if (!cursorsEnabled || prefersReducedMotion) return;

    cancelAllRafs();
    clearFootsteps();
    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
    };

    /**
     * Creates a stepped Up/Down/Left/Right footstep SVG <path> behind the cursor,
     * and removes it cleanly ~0.8s after element placement finishes.
     */
    const createFootstepPath = (
      startX: number,
      startY: number,
      color: string
    ) => {
      const group = footstepGroupRef.current;
      if (!group) return null;
      const path = document.createElementNS(SVG_NS, "path");
      let baseCmds: string[] = [
        `M ${Math.round(startX + 5)} ${Math.round(startY + 5)}`,
      ];

      path.setAttribute("d", baseCmds[0]);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", color);
      path.setAttribute("stroke-width", "2");
      path.setAttribute("stroke-dasharray", "3 6");
      path.setAttribute("stroke-linecap", "square");
      path.setAttribute("stroke-linejoin", "miter");
      path.setAttribute("opacity", "0.72");
      group.appendChild(path);

      return {
        setPrefixCmds(segmentCmds: string[]) {
          const merged =
            baseCmds.length > 1
              ? [...baseCmds, ...segmentCmds.slice(1)]
              : segmentCmds;
          path.setAttribute("d", merged.join(" "));
        },
        lockBaseCmds(segmentCmds: string[]) {
          baseCmds =
            baseCmds.length > 1
              ? [...baseCmds, ...segmentCmds.slice(1)]
              : segmentCmds;
          path.setAttribute("d", baseCmds.join(" "));
        },
        removeAfter800ms() {
          // Remove all dashed footsteps ~0.8s after placing the element
          after(680, () => {
            path.style.transition = "opacity 140ms ease";
            path.style.opacity = "0";
            after(145, () => path.remove());
          });
        },
      };
    };

    const animateArrowPath = (
      agentId: string,
      waypoints: Point2D[],
      durationMs: number,
      opts?: {
        fromScale?: number;
        toScale?: number;
        fromOpacity?: number;
        toOpacity?: number;
        footstepColor?: string;
        horizontalFirst?: boolean;
        removeFootstepsOnEnd?: boolean;
        onDone?: () => void;
      }
    ) => {
      const pts = buildOrthogonalPath(waypoints, opts?.horizontalFirst ?? false);
      const startTime = performance.now();
      const fromScale = opts?.fromScale ?? 1;
      const toScale = opts?.toScale ?? 1;
      const fromOp = opts?.fromOpacity ?? 1;
      const toOp = opts?.toOpacity ?? 1;
      const endPt = pts[pts.length - 1];
      const tracker = opts?.footstepColor
        ? createFootstepPath(pts[0].x, pts[0].y, opts.footstepColor)
        : null;

      const tick = (now: number) => {
        const rawT = clamp((now - startTime) / durationMs, 0, 1);
        const t = easeOutCubic(rawT);
        const { pos, prefixCmds } = computeOrthoPrefix(pts, t);

        applyCursorDom(agentId, {
          x: pos.x,
          y: pos.y,
          scale: fromScale + (toScale - fromScale) * t,
          opacity: fromOp + (toOp - fromOp) * t,
          visible: true,
        });
        tracker?.setPrefixCmds(prefixCmds);

        if (rawT < 1) {
          const rafId = requestAnimationFrame(tick);
          activeRafs.current.add(rafId);
        } else {
          const full = computeOrthoPrefix(pts, 1);
          tracker?.setPrefixCmds(full.prefixCmds);
          if (opts?.removeFootstepsOnEnd) tracker?.removeAfter800ms();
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
     * Single continuous fetch-and-drag using strictly Up/Down/Left/Right footsteps:
     * current -> UP -> RIGHT/LEFT staircase to screen end -> grab element ->
     * drag DOWN -> drag LEFT/RIGHT across -> UP/DOWN/LEFT/RIGHT settle at slot ->
     * remove dashed footsteps ~0.8s after placing!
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

      const offX = Math.round(
        vw * (isNarrow ? 0.94 : 1.02) +
          rand(isNarrow ? 60 : 180, isNarrow ? 140 : 400)
      );
      const startOffsetX = side === "left" ? -offX : offX;
      const startOffsetY = opts?.isNavbar
        ? Math.round(rand(-25, 45))
        : Math.round(rand(isNarrow ? -95 : -175, isNarrow ? 45 : 65));

      const pickupAbsX = slot.x + startOffsetX;
      const pickupAbsY = slot.y + startOffsetY;

      // PHASE A: Approach (current -> UP -> RIGHT/LEFT staircase -> outer end -> grab)
      const cur = cursorPoses.current[agentId] ?? { x: rootW / 2, y: 300 };
      const outDir = side === "right" ? 1 : -1;
      const liftUpY = Math.max(
        16,
        Math.round(cur.y - rand(isNarrow ? 55 : 85, isNarrow ? 110 : 175))
      );
      const midOutX = Math.round(
        clamp(
          cur.x + outDir * rand(isNarrow ? 95 : 220, isNarrow ? 175 : 380),
          24,
          rootW - 24
        )
      );
      const midStepY =
        Math.abs(pickupAbsY - liftUpY) > 280
          ? Math.round((liftUpY + pickupAbsY) * 0.52)
          : Math.round(Math.max(20, pickupAbsY - rand(75, 145)));
      const outerEdgeX = Math.round(
        clamp(
          midOutX + outDir * rand(isNarrow ? 75 : 170, isNarrow ? 130 : 280),
          24,
          rootW - 24
        )
      );

      const approachPts = buildOrthogonalPath(
        [
          { x: cur.x, y: cur.y },
          { x: cur.x, y: liftUpY },
          { x: midOutX, y: liftUpY },
          { x: midOutX, y: midStepY },
          { x: outerEdgeX, y: midStepY },
          { x: pickupAbsX, y: midStepY },
          { x: pickupAbsX, y: pickupAbsY },
        ],
        false
      );

      const tracker = createFootstepPath(cur.x, cur.y, color);

      const approachDist = Math.hypot(pickupAbsX - cur.x, pickupAbsY - cur.y);
      const approachDurMs = Math.round(
        clamp(440 + Math.pow(approachDist, 0.58) * 3.1, 560, 820)
      );

      const approachStart = performance.now();
      const approachTick = (now: number) => {
        const rawT = clamp((now - approachStart) / approachDurMs, 0, 1);
        const t = easeOutCubic(rawT);
        const { pos, prefixCmds } = computeOrthoPrefix(approachPts, t);

        applyCursorDom(agentId, {
          x: pos.x,
          y: pos.y,
          scale: 1,
          opacity: 1,
          visible: true,
        });
        tracker?.setPrefixCmds(prefixCmds);

        if (rawT < 1) {
          const rafId = requestAnimationFrame(approachTick);
          activeRafs.current.add(rafId);
        } else {
          const fullApproach = computeOrthoPrefix(approachPts, 1);
          tracker?.lockBaseCmds(fullApproach.prefixCmds);

          // PHASE B: Grab element -> drag DOWN -> drag LEFT/RIGHT -> settle into slot
          const downSwingY = opts?.isNavbar
            ? Math.round(rand(90, 155))
            : Math.round(rand(isNarrow ? 140 : 190, isNarrow ? 210 : 320));
          const sweepOvershootX =
            (side === "right" ? -1 : 1) *
            Math.round(rand(isNarrow ? 65 : 150, isNarrow ? 125 : 260));
          const settleY = Math.round(rand(-45, 50));
          const midBackX = Math.round(startOffsetX * 0.45);
          const halfDownY = Math.round(downSwingY * 0.52);

          const relDragPts = buildOrthogonalPath(
            [
              { x: startOffsetX, y: startOffsetY },
              { x: startOffsetX, y: downSwingY },
              { x: midBackX, y: downSwingY },
              { x: midBackX, y: halfDownY },
              { x: sweepOvershootX, y: halfDownY },
              { x: sweepOvershootX, y: settleY },
              { x: 0, y: settleY },
              { x: 0, y: 0 },
            ],
            false
          );
          const absDragPts = relDragPts.map((p) => ({
            x: slot.x + p.x,
            y: slot.y + p.y,
          }));

          const dragDist = Math.hypot(startOffsetX, startOffsetY);
          const dragDurMs = Math.round(
            clamp(780 + Math.pow(dragDist, 0.62) * 3.8, 960, 1260)
          );

          dragEl.setAttribute("data-built", "true");
          dragEl.setAttribute("data-dragging", "true");
          dragEl.style.opacity = "1";
          dragEl.style.transform = `translate3d(${startOffsetX}px, ${startOffsetY}px, 0) scale(0.92)`;

          const dragStartTime = performance.now();
          const dragTick = (dNow: number) => {
            const dRawT = clamp((dNow - dragStartTime) / dragDurMs, 0, 1);
            const dt = easeInOutQuad(dRawT);
            const { pos: rel } = computeOrthoPrefix(relDragPts, dt);
            const { prefixCmds: dragCmds } = computeOrthoPrefix(absDragPts, dt);
            const scale = 0.92 + 0.08 * dt;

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
            tracker?.setPrefixCmds(dragCmds);

            if (dRawT < 1) {
              const rafId = requestAnimationFrame(dragTick);
              activeRafs.current.add(rafId);
            } else {
              const fullDrag = computeOrthoPrefix(absDragPts, 1);
              tracker?.setPrefixCmds(fullDrag.prefixCmds);
              dragEl.style.transform = "";
              dragEl.removeAttribute("data-dragging");
              applyCursorDom(agentId, { x: slot.x, y: slot.y });
              // Remove all dashed footsteps ~0.8s after placing the element
              tracker?.removeAfter800ms();
              spawnRipple(slot.x, slot.y, color, false);
              if (opts?.showGuide) spawnGuideForEl(slot.el, color, true);
              opts?.onLanded?.();
            }
          };

          const rafId = requestAnimationFrame(dragTick);
          activeRafs.current.add(rafId);
        }
      };

      const rafId = requestAnimationFrame(approachTick);
      activeRafs.current.add(rafId);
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

    // Final cleanup: ONLY ONCE at the very end after Section 5 completes!
    const sendAllArrowsToBin = (startDelayMs: number) => {
      after(startDelayMs, () => setBinPhase("open"));

      after(startDelayMs + 200, () => {
        setBinPhase("swallowing");
        const binPt = measureRecycleBin();

        ARROW_SWARM.forEach((a, idx) => {
          const cur = cursorPoses.current[a.id];
          if (!cur?.visible) return;

          const stepUpY = Math.max(24, cur.y - (80 + (idx % 3) * 45));
          const midX = binPt.x + (idx % 2 === 0 ? -180 : 120) - (idx % 3) * 40;
          const aboveBinY = Math.max(40, binPt.y - 95 - (idx % 3) * 35);

          after(idx * 35, () => {
            animateArrowPath(
              a.id,
              [
                { x: cur.x, y: cur.y },
                { x: cur.x, y: stepUpY },
                { x: midX, y: stepUpY },
                { x: midX, y: aboveBinY },
                { x: binPt.x, y: aboveBinY },
                { x: binPt.x, y: binPt.y },
              ],
              600,
              {
                fromScale: 1,
                toScale: 0.12,
                fromOpacity: 1,
                toOpacity: 0,
                footstepColor: a.color,
                removeFootstepsOnEnd: true,
                onDone: () => {
                  setBinPulseTick((t) => t + 1);
                  applyCursorDom(a.id, { visible: false, opacity: 0 });
                },
              }
            );
          });
        });
      });

      const swallowEnd = startDelayMs + 200 + ARROW_SWARM.length * 35 + 680;
      after(swallowEnd, () => {
        setBinPhase("closing");
        hideAllCursorsDom();
      });

      after(swallowEnd + 820, () => {
        setBinPhase("hidden");
        clearFootsteps();
        onSwarmComplete?.();
      });
    };

    // =========================================================================
    // SINGLE UNBROKEN MISSION:
    // Blank -> 1 Arrow Center -> All 10 Born ONCE -> Sec 1 -> Sec 2 -> Sec 3 -> Sec 4 -> Sec 5 -> Recycle Bin!
    // =========================================================================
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

      // 1 solo arrow enters center with orthogonal Up/Down/Left/Right footsteps
      animateArrowPath(
        SOLO_ORIGIN.id,
        [
          { x: cx - 220, y: cy + 165 },
          { x: cx - 220, y: cy - 85 },
          { x: cx + 70, y: cy - 85 },
          { x: cx + 70, y: cy + 40 },
          { x: cx, y: cy + 40 },
          { x: cx, y: cy },
        ],
        680,
        {
          footstepColor: SOLO_ORIGIN.color,
          removeFootstepsOnEnd: true,
          onDone: () => {
            after(140, () => {
              spawnRipple(cx, cy, "#38BDF8", true);
              spawnRipple(cx, cy, "#F472B6", true);
              applyCursorDom(SOLO_ORIGIN.id, { visible: false, opacity: 0 });

              const vw =
                typeof window !== "undefined" ? window.innerWidth : rootW;
              const isNarrow = vw < 768;

              // Non-uniform birth scatter ONCE at center along stepped legs
              const baseAngles = [
                -2.6, -1.95, -1.15, -0.45, 0.25, 0.95, 1.65, 2.35, -2.95, 0.55,
              ];
              ARROW_SWARM.forEach((a, idx) => {
                const angle = baseAngles[idx] + rand(-0.35, 0.35);
                const radius = rand(
                  isNarrow ? 65 : 95,
                  isNarrow ? 155 : 310
                );
                const tx = clamp(
                  Math.round(cx + Math.cos(angle) * radius),
                  24,
                  rootW - 28
                );
                const ty = Math.max(
                  28,
                  Math.round(cy + Math.sin(angle) * radius * rand(0.75, 1.2))
                );
                const midX = clamp(
                  Math.round((cx + tx) / 2 + rand(-55, 55)),
                  24,
                  rootW - 28
                );

                animateArrowPath(
                  a.id,
                  [
                    { x: cx, y: cy },
                    { x: midX, y: Math.max(24, cy + Math.round(rand(-95, 95))) },
                    { x: tx, y: ty },
                  ],
                  Math.round(rand(380, 500)),
                  {
                    fromScale: 0.2,
                    toScale: 1,
                    horizontalFirst: idx % 2 === 0,
                    footstepColor: a.color,
                    removeFootstepsOnEnd: true,
                  }
                );
              });

              // -----------------------------------------------------------------
              // WAVE 1: NAVBAR + SECTION 1 (HERO)
              // -----------------------------------------------------------------
              after(500, () => {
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

                fetchAndDragElement("ada", "heroBadge", "left", "#FB7185");
                fetchAndDragElement("maya", "heroPhoto", "right", "#F472B6", {
                  showGuide: true,
                });
                fetchAndDragElement("linus", "heroTitle", "left", "#38BDF8", {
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
                      42,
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
                              { x: penSlot.x, y: Math.max(20, penSlot.y - 45) },
                              { x: penSlot.x, y: penSlot.y },
                            ],
                            360,
                            {
                              footstepColor: "#38BDF8",
                              removeFootstepsOnEnd: true,
                            }
                          );
                        }
                        onSetPenDrawn(true);
                      }
                    );
                  },
                });
              });

              after(900, () => {
                fetchAndDragElement("hedy", "heroSummary", "left", "#22D3EE", {
                  onLanded: () => {
                    runTyping(
                      "hero-role",
                      "Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder",
                      16,
                      2,
                      () => {
                        onSetSelectionFlash(true);
                        after(450, () => onSetSelectionFlash(false));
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
                fetchAndDragElement("tim", "heroSpec", "right", "#818CF8", {
                  showGuide: true,
                });
              });

              after(1280, () => {
                fetchAndDragElement("alan", "heroNote1", "left", "#34D399");
                fetchAndDragElement("grace", "heroNote2", "right", "#A78BFA");
              });

              after(2680, () => {
                fetchAndDragElement("ada", "heroCta", "left", "#FB7185");
              });

              after(4880, () => {
                onRevealFrame("hero");
                onSetToolbarVisible(true);
              });

              // -----------------------------------------------------------------
              // WAVE 2: SECTION 2 (EXPERIENCE) — SAME ARROWS!
              // -----------------------------------------------------------------
              after(5050, () => {
                fetchAndDragElement("grace", "expHeader", "left", "#A78BFA", {
                  onLanded: () =>
                    runTyping(
                      "exp-heading",
                      "Industry & Internship Experience",
                      16,
                      2
                    ),
                });
                fetchAndDragElement("ada", "exp0", "left", "#FB7185", {
                  showGuide: true,
                  onLanded: () =>
                    runTyping("exp-role-0", "Odoo Development Intern", 18, 2),
                });
                fetchAndDragElement("linus", "exp1", "right", "#38BDF8", {
                  showGuide: true,
                  onLanded: () =>
                    runTyping("exp-role-1", "AI / NLP Domain Intern", 18, 2),
                });
              });

              after(7250, () => {
                onRevealFrame("experience");
              });

              // -----------------------------------------------------------------
              // WAVE 3: SECTION 3 (PROJECTS) — SAME ARROWS!
              // -----------------------------------------------------------------
              after(7420, () => {
                fetchAndDragElement("ken", "projHeader", "right", "#FBBF24", {
                  onLanded: () =>
                    runTyping(
                      "proj-heading",
                      "Featured Engineering Projects",
                      16,
                      2
                    ),
                });
                fetchAndDragElement("maya", "proj0", "left", "#F472B6", {
                  showGuide: true,
                  onLanded: () =>
                    runTyping(
                      "proj-title-0",
                      dharamveerData.projects[0].name,
                      16,
                      2
                    ),
                });
                fetchAndDragElement("linus", "proj1", "right", "#38BDF8", {
                  showGuide: true,
                  onLanded: () =>
                    runTyping(
                      "proj-title-1",
                      dharamveerData.projects[1].name,
                      18,
                      1
                    ),
                });
                fetchAndDragElement("grace", "proj2", "left", "#A78BFA", {
                  onLanded: () =>
                    runTyping(
                      "proj-title-2",
                      dharamveerData.projects[2].name,
                      18,
                      1
                    ),
                });
                fetchAndDragElement("alan", "proj3", "right", "#34D399", {
                  onLanded: () =>
                    runTyping(
                      "proj-title-3",
                      dharamveerData.projects[3].name,
                      18,
                      1
                    ),
                });
              });

              after(9620, () => {
                onRevealFrame("projects");
              });

              // -----------------------------------------------------------------
              // WAVE 4: SECTION 4 (DSA & STACK) — SAME ARROWS!
              // -----------------------------------------------------------------
              after(9790, () => {
                fetchAndDragElement("ken", "skillLc", "left", "#FBBF24", {
                  showGuide: true,
                  onLanded: () => {
                    runTyping("skill-lc-title", "LeetCode DSA Progress", 16, 2);
                    const target = dharamveerData.leetcode.totalSolved;
                    const countStart = performance.now();
                    const countDur = 850;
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
                });
                fetchAndDragElement("hedy", "skillStack0", "right", "#22D3EE");
                fetchAndDragElement("ada", "skillStack1", "right", "#FB7185");
                fetchAndDragElement("tim", "skillStack2", "right", "#818CF8");
                fetchAndDragElement("maya", "skillEdu", "left", "#F472B6", {
                  onLanded: () =>
                    runTyping(
                      "skill-edu-degree",
                      dharamveerData.profile.degree,
                      14,
                      2
                    ),
                });
              });

              after(12050, () => {
                onRevealFrame("skills");
              });

              // -----------------------------------------------------------------
              // WAVE 5: SECTION 5 (CONTACT) — SAME ARROWS!
              // -----------------------------------------------------------------
              after(12220, () => {
                fetchAndDragElement("zoe", "contactInfo", "left", "#F97316", {
                  showGuide: true,
                  onLanded: () =>
                    runTyping(
                      "contact-heading",
                      "Open to AI/ML, Backend & SWE Internships.",
                      14,
                      2
                    ),
                });
                fetchAndDragElement("kai", "contactForm", "right", "#2DD4BF", {
                  showGuide: true,
                });
              });

              after(14450, () => {
                onRevealFrame("contact");
              });

              // -----------------------------------------------------------------
              // FINAL BIN CLEANUP: ONCE AT THE VERY END AFTER ALL SECTIONS & FOOTSTEPS FINISH!
              // -----------------------------------------------------------------
              sendAllArrowsToBin(15250);
            });
          },
        }
      );
    });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      cancelAllRafs();
      clearFootsteps();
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
          {/* Dynamic Footstep Breadcrumb Paths (removed 0.8s after element placement) */}
          <g ref={footstepGroupRef} />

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

      {/* Dark Glass Recycle Bin Finale (appears ONCE at the very end) */}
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
