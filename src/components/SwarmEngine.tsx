"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { dharamveerData } from "@/data/portfolio";
import type {
  CursorHighlightEvent,
  PieceId,
  PieceState,
  SectionId,
} from "./SwarmContext";

type CursorTool = "arrow" | "grab" | "cross" | "ibeam" | "pen";
type BinPhase = "hidden" | "open" | "swallowing" | "closing";

interface CursorPose {
  x: number;
  y: number;
  rotate: number;
  visible: boolean;
  scale: number;
  opacity: number;
  tool: CursorTool;
  syncMode?: "emerge" | "drag" | "bin" | "spring";
}

interface TrajectoryLine {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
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
  onSetPiece: (id: PieceId, state: PieceState) => void;
  onLandAllPieces: () => void;
  onSetToolbarVisible: (visible: boolean) => void;
  onSetHeroTyping: (patch: {
    typedHeroName?: string;
    typedHeroRole?: string;
    nameCaretOn?: boolean;
    roleCaretOn?: boolean;
    heroSelectionFlash?: boolean;
    heroPenDrawn?: boolean;
  }) => void;
  onHighlightTarget: (highlight: CursorHighlightEvent | null) => void;
  chatOpen: boolean;
  onCloseChat: () => void;
  onPointerCoords: (coords: { x: number; y: number }) => void;
}

const FULL_NAME = dharamveerData.profile.name;
const FULL_ROLE =
  "Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder";

const SOLO_ORIGIN = {
  id: "origin",
  color: "#38BDF8",
};

function createHiddenCursors(): Record<string, CursorPose> {
  const map: Record<string, CursorPose> = {
    origin: {
      x: 600,
      y: 360,
      rotate: 0,
      visible: false,
      scale: 1,
      opacity: 1,
      tool: "arrow",
    },
  };
  dharamveerData.swarmAgents.forEach((a) => {
    map[a.id] = {
      x: 600,
      y: 360,
      rotate: 0,
      visible: false,
      scale: 0.2,
      opacity: 0,
      tool: a.tool,
    };
  });
  return map;
}

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export function SwarmEngine({
  rootRef,
  cursorsEnabled,
  buildRunId,
  instantFinishTick,
  onSetPiece,
  onLandAllPieces,
  onSetToolbarVisible,
  onSetHeroTyping,
  onHighlightTarget,
  onPointerCoords,
}: SwarmEngineProps) {
  const prefersReducedMotion = useReducedMotion();
  const [cursors, setCursors] =
    useState<Record<string, CursorPose>>(createHiddenCursors);
  const [guides, setGuides] = useState<GuideRect[]>([]);
  const [trails, setTrails] = useState<TrajectoryLine[]>([]);
  const [ripples, setRipples] = useState<PingRipple[]>([]);
  const [binPhase, setBinPhase] = useState<BinPhase>("hidden");
  const [binPulseTick, setBinPulseTick] = useState(0);

  const binRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(1);
  const builtSectionsRef = useRef<Set<SectionId>>(new Set());

  const spawnRipple = (x: number, y: number, color: string, large = false) => {
    const id = seqRef.current++;
    setRipples((prev) => [...prev.slice(-10), { id, x, y, color, large }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  };

  const spawnTrail = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    duration = 1150
  ) => {
    const id = seqRef.current++;
    setTrails((prev) => [...prev.slice(-12), { id, x1, y1, x2, y2, color }]);
    window.setTimeout(() => {
      setTrails((prev) => prev.filter((item) => item.id !== id));
    }, duration);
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
    }, 900);
  };

  const measureSlot = (
    attr: string,
    rx = 0.5,
    ry = 0.5,
    dx = 0,
    dy = 0
  ): { x: number; y: number; el: HTMLElement } | null => {
    const root = rootRef.current;
    if (!root) return null;
    const el = root.querySelector<HTMLElement>(`[data-cursor-target="${attr}"]`);
    if (!el) return null;
    const rr = root.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return {
      x: Math.round(r.left - rr.left + r.width * rx + dx),
      y: Math.round(r.top - rr.top + r.height * ry + dy),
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
          y: Math.round(br.top - rr.top + br.height * 0.35),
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

  // Track mouse coordinates for footer HUD
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      onPointerCoords({
        x: Math.round(e.clientX),
        y: Math.round(e.clientY),
      });
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [onPointerCoords]);

  // Instant Finish / Reduced Motion escape hatch
  useEffect(() => {
    if (prefersReducedMotion || instantFinishTick > 0) {
      const timer = window.setTimeout(() => {
        onLandAllPieces();
        onSetToolbarVisible(true);
        onSetHeroTyping({
          typedHeroName: FULL_NAME,
          typedHeroRole: FULL_ROLE,
          nameCaretOn: false,
          roleCaretOn: false,
          heroSelectionFlash: false,
          heroPenDrawn: true,
        });
        onHighlightTarget(null);
        setGuides([]);
        setTrails([]);
        setBinPhase("hidden");
        setCursors(createHiddenCursors());
        (
          ["hero", "experience", "projects", "skills", "contact"] as SectionId[]
        ).forEach((id) => builtSectionsRef.current.add(id));
      }, 0);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instantFinishTick, prefersReducedMotion]);

  // Clumsy Multi-Cursor Corner-Drag Choreography
  useEffect(() => {
    if (!cursorsEnabled || prefersReducedMotion) return;

    builtSectionsRef.current = new Set();
    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
    };

    const setCursor = (
      id: string,
      patch: Partial<CursorPose> & { rippleColor?: string; largeRipple?: boolean }
    ) => {
      const { rippleColor, largeRipple, ...posePatch } = patch;
      if (
        rippleColor &&
        posePatch.x !== undefined &&
        posePatch.y !== undefined
      ) {
        spawnRipple(posePatch.x, posePatch.y, rippleColor, largeRipple);
      }
      setCursors((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          ...posePatch,
        },
      }));
    };

    // Helper: Clumsy corner drag — overshoots pickup slightly, wobbles, drags from corner, double-nudges on drop!
    const dragPieceClumsily = (
      agentId: string,
      pieceId: PieceId,
      targetAttr: string,
      dx: number,
      dy: number,
      color: string,
      wobbleSign = 1,
      showGuide = true
    ) => {
      // Grab the leading inner edge of the card (right edge when coming from left, left edge when coming from right)
      const rx = dx < 0 ? 0.78 : dx > 0 ? 0.22 : 0.5;
      const slot = measureSlot(targetAttr, rx, 0.35);
      if (!slot) {
        onSetPiece(pieceId, "landed");
        return;
      }

      const w = rootRef.current?.clientWidth ?? 1200;
      const scale = w < 768 ? 0.34 : w < 1024 ? 0.56 : 1;
      const sx = Math.round(dx * scale);
      const sy = Math.round(dy * scale);

      // Keep cursor visible near screen corners while grabbing the staged corner card
      const pickupX = clamp(slot.x + sx, 16, w - 30);
      const pickupY = Math.max(24, slot.y + sy);

      // 1. Clumsy approach: cursor overshoots pickup point slightly & tilts awkwardly
      setCursor(agentId, {
        x: clamp(pickupX + wobbleSign * 34, 16, w - 30),
        y: Math.max(20, pickupY - 26),
        rotate: wobbleSign * -22,
        visible: true,
        scale: 1,
        opacity: 1,
        tool: "arrow",
        syncMode: "spring",
      });

      // 2. Stumbles back onto card corner & grabs it!
      after(190, () => {
        onSetPiece(pieceId, "staged");
        setCursor(agentId, {
          x: pickupX,
          y: pickupY,
          rotate: wobbleSign * 14,
          tool: "grab",
          syncMode: "spring",
        });
      });

      // 3. Drags card across screen from the corner with clumsy tilt & dashed vector trail
      after(360, () => {
        spawnTrail(pickupX, pickupY, slot.x, slot.y, color, 1200);
        onSetPiece(pieceId, "landed");
        setCursor(agentId, {
          x: slot.x + wobbleSign * 14,
          y: slot.y - 10,
          rotate: wobbleSign * -12,
          tool: "grab",
          syncMode: "drag",
        });
      });

      // 4. Clumsy drop-nudge into clean alignment
      after(1420, () => {
        setCursor(agentId, {
          x: slot.x,
          y: slot.y,
          rotate: wobbleSign * 8,
          tool: "arrow",
          syncMode: "spring",
        });
      });

      after(1580, () => {
        setCursor(agentId, {
          rotate: 0,
          rippleColor: color,
        });
        if (showGuide) spawnGuideForEl(slot.el, color, true);
      });
    };

    // Helper: Clumsy zig-zag dash into Recycle Bin -> Bin closes & disappears!
    const sendCursorsToRecycleBin = (agentIds: string[], startDelayMs: number) => {
      after(startDelayMs, () => {
        setBinPhase("open");
      });

      after(startDelayMs + 260, () => {
        setBinPhase("swallowing");
        const binPt = measureRecycleBin();

        agentIds.forEach((id, idx) => {
          const jitterX = (idx % 2 === 0 ? -1 : 1) * (36 + (idx % 3) * 18);
          const jitterY = -48 - (idx % 3) * 20;

          // Clumsy stumble/bounce just above the bin first
          after(idx * 55, () => {
            setCursor(id, {
              x: binPt.x + jitterX,
              y: binPt.y + jitterY,
              rotate: idx % 2 === 0 ? -24 : 26,
              visible: true,
              scale: 0.9,
              opacity: 1,
              tool: "arrow",
              syncMode: "spring",
            });
          });

          // Then dive straight into the bin!
          after(idx * 55 + 210, () => {
            setCursor(id, {
              x: binPt.x,
              y: binPt.y,
              rotate: idx % 2 === 0 ? 180 : -180,
              visible: true,
              scale: 0.1,
              opacity: 0,
              tool: "arrow",
              syncMode: "bin",
            });
            after(360, () => {
              setBinPulseTick((t) => t + 1);
            });
          });
        });
      });

      const swallowEnd = startDelayMs + 260 + agentIds.length * 55 + 680;
      after(swallowEnd, () => {
        setBinPhase("closing");
        setCursors(createHiddenCursors());
      });

      after(swallowEnd + 460, () => {
        setBinPhase("hidden");
      });
    };

    const rootW = rootRef.current?.clientWidth ?? 1200;
    const isNarrow = rootW < 768;
    const cx = Math.round(rootW / 2);
    const cy = Math.round(
      typeof window !== "undefined" ? window.innerHeight * 0.43 : 340
    );

    // STAGE 0 (0ms): Completely Blank Dark Canvas
    after(20, () => {
      setBinPhase("hidden");
      onSetToolbarVisible(false);
      onSetHeroTyping({
        typedHeroName: "",
        typedHeroRole: "",
        nameCaretOn: false,
        roleCaretOn: false,
        heroSelectionFlash: false,
        heroPenDrawn: false,
      });
      const init = createHiddenCursors();
      init.origin = {
        x: cx - 190,
        y: cy + 170,
        rotate: -18,
        visible: true,
        scale: 1,
        opacity: 1,
        tool: "arrow",
        syncMode: "spring",
      };
      setCursors(init);
    });

    // STAGE 1 (140ms): Solo cursor stumbles into exact center (slight overshoot then centers!)
    after(140, () => {
      setCursor("origin", {
        x: cx + 28,
        y: cy - 22,
        rotate: 16,
        visible: true,
        scale: 1.08,
        opacity: 1,
        syncMode: "spring",
      });
      after(260, () => {
        setCursor("origin", {
          x: cx,
          y: cy,
          rotate: 0,
          scale: 1.15,
          syncMode: "spring",
        });
      });
    });

    // STAGE 2 (820ms): ALL 8 CURSORS EMERGE OUT OF ONE CURSOR AT CENTER (cx, cy)!
    after(820, () => {
      spawnRipple(cx, cy, "#38BDF8", true);
      spawnRipple(cx, cy, "#F472B6", true);

      setCursors((prev) => {
        const next = { ...prev };
        dharamveerData.swarmAgents.forEach((a) => {
          next[a.id] = {
            x: cx,
            y: cy,
            rotate: 0,
            visible: true,
            scale: 0.2,
            opacity: 0.95,
            tool: a.tool,
            syncMode: "emerge",
          };
        });
        return next;
      });
    });

    // STAGE 2B (920ms): Clumsy chaotic burst outward from (cx, cy) toward left & right corners
    after(920, () => {
      const ring = isNarrow ? 95 : 175;
      dharamveerData.swarmAgents.forEach((a, idx) => {
        const angle =
          (idx / dharamveerData.swarmAgents.length) * Math.PI * 2 +
          (idx % 2 === 0 ? 0.18 : -0.18);
        const tx = clamp(Math.round(cx + Math.cos(angle) * ring), 18, rootW - 32);
        const ty = Math.max(30, Math.round(cy + Math.sin(angle) * ring));
        after(idx * 28, () => {
          spawnTrail(cx, cy, tx, ty, a.color, 650);
          setCursor(a.id, {
            x: tx,
            y: ty,
            rotate: idx % 2 === 0 ? -16 : 18,
            visible: true,
            scale: 1,
            opacity: 1,
            tool: a.tool,
            syncMode: "emerge",
          });
        });
      });

      after(360, () => {
        setCursor("origin", { visible: false, scale: 0.2, opacity: 0 });
      });
    });

    // STAGE 3: WHOLE CONTENT DRAGGED FROM CORNERS (LEFT & RIGHT)!
    // Top-Left & Bottom-Left drags (Badge, Headline Block, Summary, CTAs, Sticky Note 1)
    // Top-Right & Bottom-Right drags (Portrait Photo, dharamveer.json Spec Card, Sticky Note 2)

    after(1280, () => {
      // Top-Left corner: Badge
      dragPieceClumsily(
        "ada",
        "heroBadge",
        "hero-badge",
        -460,
        -220,
        "#FB7185",
        -1,
        false
      );

      // Top-Right corner: Portrait Photo Card
      dragPieceClumsily(
        "maya",
        "heroPhoto",
        "hero-photo",
        520,
        -240,
        "#F472B6",
        1,
        true
      );
    });

    // Top-Left corner: Entire Headline Block dragged in + clumsy typing of "Dharamveer A" + Pen underline
    after(1460, () => {
      dragPieceClumsily(
        "linus",
        "heroTitle",
        "hero-title",
        -500,
        -170,
        "#38BDF8",
        1,
        false
      );

      after(350, () => {
        onSetHeroTyping({ nameCaretOn: true });
        let i = 0;
        const stepName = () => {
          i += 1;
          onSetHeroTyping({
            typedHeroName: FULL_NAME.slice(0, i),
            nameCaretOn: i < FULL_NAME.length,
          });
          if (i < FULL_NAME.length) {
            after(55, stepName);
          } else {
            const penSlot = measureSlot("hero-pen", 0.94, 0.5);
            if (penSlot) {
              setCursor("grace", {
                x: penSlot.x,
                y: penSlot.y,
                rotate: -14,
                visible: true,
                scale: 1,
                opacity: 1,
                tool: "pen",
                syncMode: "drag",
              });
            }
            onSetHeroTyping({ heroPenDrawn: true });
          }
        };
        stepName();
      });
    });

    // Bottom-Left corner: Summary & Bio dragged in + Hedy types Role
    after(2100, () => {
      dragPieceClumsily(
        "hedy",
        "heroSummary",
        "hero-summary",
        -520,
        210,
        "#22D3EE",
        -1,
        false
      );

      onSetHeroTyping({ roleCaretOn: true });
      let j = 0;
      const stepRole = () => {
        j += 2;
        onSetHeroTyping({
          typedHeroRole: FULL_ROLE.slice(0, j),
          roleCaretOn: j < FULL_ROLE.length,
        });
        if (j < FULL_ROLE.length) {
          after(24, stepRole);
        } else {
          onSetHeroTyping({
            typedHeroRole: FULL_ROLE,
            roleCaretOn: false,
            heroSelectionFlash: true,
          });
          after(620, () => {
            onSetHeroTyping({ heroSelectionFlash: false });
          });
        }
      };
      stepRole();
    });

    // Bottom-Right corner: Spec Card (`dharamveer.json`)
    after(2250, () => {
      dragPieceClumsily(
        "ken",
        "heroSpec",
        "hero-spec",
        510,
        220,
        "#FBBF24",
        1,
        true
      );
    });

    // Bottom-Left corner: CTAs & Sticky Note 1; Bottom-Right corner: Sticky Note 2
    after(2680, () => {
      dragPieceClumsily(
        "ada",
        "heroCta",
        "hero-cta",
        -470,
        260,
        "#FB7185",
        1,
        false
      );
      dragPieceClumsily(
        "alan",
        "heroNote1",
        "hero-note-1",
        -440,
        280,
        "#34D399",
        -1,
        false
      );
      after(140, () => {
        dragPieceClumsily(
          "tim",
          "heroNote2",
          "hero-note-2",
          480,
          280,
          "#818CF8",
          1,
          false
        );
      });
    });

    // STAGE 4 (4550ms): Frame & Toolbar appear smoothly
    after(4550, () => {
      builtSectionsRef.current.add("hero");
      onSetPiece("heroFrame", "landed");
      onSetToolbarVisible(true);
      onHighlightTarget(null);
    });

    // STAGE 5 (4750ms): All 8 clumsy cursors zig-zag into Recycle Bin -> Bin disappears!
    sendCursorsToRecycleBin(
      dharamveerData.swarmAgents.map((a) => a.id),
      4750
    );

    // SCROLL-TRIGGERED SECTION EMERGENCE & CORNER DRAGS (FEW FROM LEFT, FEW FROM RIGHT)
    const root = rootRef.current;
    let observer: IntersectionObserver | null = null;
    if (root && typeof IntersectionObserver !== "undefined") {
      const sectionRecipes: Record<
        Exclude<SectionId, "hero">,
        Array<{
          agent: string;
          piece: PieceId;
          target: string;
          dx: number;
          dy: number;
          color: string;
          wobble: number;
        }>
      > = {
        experience: [
          {
            agent: "ada",
            piece: "exp0",
            target: "exp-0",
            dx: -480,
            dy: 200,
            color: "#FB7185",
            wobble: -1,
          },
          {
            agent: "linus",
            piece: "exp1",
            target: "exp-1",
            dx: 480,
            dy: 200,
            color: "#38BDF8",
            wobble: 1,
          },
        ],
        projects: [
          {
            agent: "maya",
            piece: "proj0",
            target: "proj-0",
            dx: -500,
            dy: -180,
            color: "#F472B6",
            wobble: -1,
          },
          {
            agent: "linus",
            piece: "proj1",
            target: "proj-1",
            dx: 500,
            dy: -180,
            color: "#38BDF8",
            wobble: 1,
          },
          {
            agent: "grace",
            piece: "proj2",
            target: "proj-2",
            dx: -500,
            dy: 210,
            color: "#A78BFA",
            wobble: 1,
          },
          {
            agent: "alan",
            piece: "proj3",
            target: "proj-3",
            dx: 500,
            dy: 210,
            color: "#34D399",
            wobble: -1,
          },
        ],
        skills: [
          {
            agent: "ken",
            piece: "skillLc",
            target: "skill-lc",
            dx: -500,
            dy: 190,
            color: "#FBBF24",
            wobble: -1,
          },
          {
            agent: "hedy",
            piece: "skillStack",
            target: "skill-stack",
            dx: 500,
            dy: 190,
            color: "#22D3EE",
            wobble: 1,
          },
          {
            agent: "maya",
            piece: "skillEdu",
            target: "skill-edu",
            dx: -440,
            dy: 230,
            color: "#F472B6",
            wobble: 1,
          },
        ],
        contact: [
          {
            agent: "maya",
            piece: "contactInfo",
            target: "contact-info",
            dx: -480,
            dy: 200,
            color: "#F472B6",
            wobble: -1,
          },
          {
            agent: "linus",
            piece: "contactForm",
            target: "contact-form",
            dx: 480,
            dy: 200,
            color: "#38BDF8",
            wobble: 1,
          },
        ],
      };

      const headerPieceFor: Record<Exclude<SectionId, "hero">, PieceId> = {
        experience: "expHeader",
        projects: "projHeader",
        skills: "skillHeader",
        contact: "contactHeader",
      };

      const runSectionSplit = (secId: Exclude<SectionId, "hero">) => {
        if (builtSectionsRef.current.has(secId)) return;
        builtSectionsRef.current.add(secId);

        const secCenter = measureSlot(`${secId}-frame`, 0.5, 0.35);
        const sx = secCenter?.x ?? cx;
        const sy = secCenter?.y ?? cy + 400;

        setCursor("origin", {
          x: sx,
          y: sy,
          rotate: 0,
          visible: true,
          scale: 1,
          opacity: 1,
          tool: "arrow",
          syncMode: "spring",
        });

        after(240, () => {
          spawnRipple(sx, sy, "#38BDF8", true);
          onSetPiece(headerPieceFor[secId], "landed");

          const recipe = sectionRecipes[secId];
          recipe.forEach((item) => {
            setCursor(item.agent, {
              x: sx,
              y: sy,
              rotate: item.wobble * 14,
              visible: true,
              scale: 0.25,
              opacity: 0.95,
              tool: "grab",
              syncMode: "emerge",
            });
          });

          after(120, () => {
            setCursor("origin", { visible: false, scale: 0.25, opacity: 0 });
            recipe.forEach((item, idx) => {
              after(idx * 75, () => {
                dragPieceClumsily(
                  item.agent,
                  item.piece,
                  item.target,
                  item.dx,
                  item.dy,
                  item.color,
                  item.wobble,
                  idx < 2
                );
              });
            });

            const finishDelay = recipe.length * 75 + 1700;
            sendCursorsToRecycleBin(
              recipe.map((r) => r.agent),
              finishDelay
            );
          });
        });
      };

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const secId = entry.target.getAttribute(
              "data-swarm-section"
            ) as SectionId | null;
            if (secId && secId !== "hero") {
              runSectionSplit(secId);
            }
          });
        },
        { threshold: 0.14 }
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
      observer?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildRunId, cursorsEnabled, prefersReducedMotion]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      >
        {/* Dashed Vector Trails & Alignment Guides */}
        <svg className="absolute inset-0 h-full w-full overflow-visible">
          {trails.map((t) => (
            <line
              key={t.id}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.color}
              strokeWidth="1.6"
              strokeDasharray="5 5"
              opacity="0.55"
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

        {/* Center Split & Drop Ping Ripples */}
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

        {/* Clumsy Nameless Luminous Cursors */}
        {cursorsEnabled &&
          !prefersReducedMotion &&
          [SOLO_ORIGIN, ...dharamveerData.swarmAgents].map((agent) => {
            const pose = cursors[agent.id];
            if (!pose?.visible) return null;

            const transition =
              pose.syncMode === "drag"
                ? { duration: 1.08, ease: [0.22, 1.12, 0.36, 1] as const }
                : pose.syncMode === "bin"
                  ? { duration: 0.38, ease: [0.4, 0, 0.9, 0.65] as const }
                  : pose.syncMode === "emerge"
                    ? {
                        type: "spring" as const,
                        stiffness: 190,
                        damping: 14,
                        mass: 0.55,
                      }
                    : {
                        x: {
                          type: "spring" as const,
                          stiffness: 175,
                          damping: 14,
                          mass: 0.55,
                        },
                        y: {
                          type: "spring" as const,
                          stiffness: 175,
                          damping: 14,
                          mass: 0.55,
                        },
                        rotate: {
                          type: "spring" as const,
                          stiffness: 200,
                          damping: 12,
                        },
                        scale: { duration: 0.2 },
                        opacity: { duration: 0.2 },
                      };

            return (
              <motion.div
                key={agent.id}
                initial={{
                  opacity: 0,
                  scale: 0.2,
                  rotate: 0,
                  x: pose.x,
                  y: pose.y,
                }}
                animate={{
                  opacity: pose.opacity,
                  scale: pose.scale,
                  rotate: pose.rotate,
                  x: pose.x,
                  y: pose.y,
                }}
                transition={transition}
                className="absolute top-0 left-0 will-change-transform"
              >
                <SwarmCursorIcon tool={pose.tool} color={agent.color} />
              </motion.div>
            );
          })}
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

function SwarmCursorIcon({ tool, color }: { tool: CursorTool; color: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      style={{ filter: `drop-shadow(0 0 7px ${color}66)` }}
    >
      {tool === "cross" && (
        <>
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
        </>
      )}
      {tool === "ibeam" && (
        <path
          d="M8 4H16M8 20H16M12 4V20"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {tool === "pen" && (
        <path
          d="M4 20L8.2 18.8L19 8L16 5L5.2 15.8L4 20Z"
          fill={color}
          stroke="#07090D"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
      {tool === "grab" && (
        <path
          d="M9 11.5V6.5a1.2 1.2 0 0 1 2.4 0v4m0-2.5V5.5a1.2 1.2 0 0 1 2.4 0V11m0-2.2V6.8a1.2 1.2 0 0 1 2.4 0v5.7m0-3.2a1.2 1.2 0 0 1 2.3.5v4.4a5.2 5.2 0 0 1-5.2 5.3h-1.2a4.6 4.6 0 0 1-4-2.3l-1.9-3.2a1.2 1.2 0 0 1 2-1.3L9 14"
          fill="#0B0F17"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {tool === "arrow" && (
        <path
          d="M4.6 3.9C4.2 3.1 4.9 2.4 5.7 2.8L20.6 9.4C21.5 9.8 21.4 11.1 20.4 11.3L13.9 12.9C13.4 13 13 13.4 12.9 13.9L11.3 20.4C11.1 21.4 9.8 21.5 9.4 20.6L4.6 3.9Z"
          fill={color}
          stroke="#07090D"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
