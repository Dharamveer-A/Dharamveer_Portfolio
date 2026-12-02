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
  color: "#0D99FF",
};

function createHiddenCursors(): Record<string, CursorPose> {
  const map: Record<string, CursorPose> = {
    origin: {
      x: 600,
      y: 360,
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
      visible: false,
      scale: 0.25,
      opacity: 0,
      tool: a.tool,
    };
  });
  return map;
}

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
    duration = 1050
  ) => {
    const id = seqRef.current++;
    setTrails((prev) => [...prev.slice(-10), { id, x1, y1, x2, y2, color }]);
    window.setTimeout(() => {
      setTrails((prev) => prev.filter((item) => item.id !== id));
    }, duration);
  };

  const spawnGuideForEl = (
    el: HTMLElement | null,
    color = "#F24822",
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

  // Track mouse coordinates for footer status bar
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

  // Main Choreography:
  // Blank -> 1 cursor at center -> All cursors emerge out of that 1 point ->
  // Dramatic physical drags & typing -> All cursors go into Recycle Bin -> Bin disappears!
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

    // Helper: Sweep all currently visible cursors into the Recycle Bin, then hide the bin
    const sendCursorsToRecycleBin = (agentIds: string[], startDelayMs: number) => {
      after(startDelayMs, () => {
        setBinPhase("open");
      });

      after(startDelayMs + 280, () => {
        setBinPhase("swallowing");
        const binPt = measureRecycleBin();

        agentIds.forEach((id, idx) => {
          after(idx * 55, () => {
            setCursor(id, {
              x: binPt.x,
              y: binPt.y,
              visible: true,
              scale: 0.12,
              opacity: 0,
              tool: "arrow",
              syncMode: "bin",
            });
            after(420, () => {
              setBinPulseTick((t) => t + 1);
            });
          });
        });
      });

      const swallowEnd = startDelayMs + 280 + agentIds.length * 55 + 520;
      after(swallowEnd, () => {
        setBinPhase("closing");
        setCursors(createHiddenCursors());
      });

      after(swallowEnd + 460, () => {
        setBinPhase("hidden");
      });
    };

    // Helper: Synchronized big physical cursor drag from staged offset (dx, dy) -> (0, 0)
    const dragPieceWithCursor = (
      agentId: string,
      pieceId: PieceId,
      targetAttr: string,
      dx: number,
      dy: number,
      color: string,
      showGuide = true
    ) => {
      const slot = measureSlot(targetAttr, 0.38, 0.28);
      if (!slot) {
        onSetPiece(pieceId, "landed");
        return;
      }

      const scale = (rootRef.current?.clientWidth ?? 1200) < 768 ? 0.38 : 1;
      const sx = Math.round(dx * scale);
      const sy = Math.round(dy * scale);
      const pickupX = slot.x + sx;
      const pickupY = slot.y + sy;

      // Move cursor to pickup point and show card lifted + highlighted
      onSetPiece(pieceId, "staged");
      setCursor(agentId, {
        x: pickupX,
        y: pickupY,
        visible: true,
        scale: 1,
        opacity: 1,
        tool: "grab",
        syncMode: "spring",
      });

      // Drag card + cursor together along visible dashed trajectory over 1050ms
      after(260, () => {
        spawnTrail(pickupX, pickupY, slot.x, slot.y, color, 1100);
        onSetPiece(pieceId, "landed");
        setCursor(agentId, {
          x: slot.x,
          y: slot.y,
          visible: true,
          scale: 1,
          opacity: 1,
          tool: "grab",
          syncMode: "drag",
        });
      });

      // Drop snap ripple & dimension guides
      after(1320, () => {
        setCursor(agentId, {
          tool: "arrow",
          syncMode: "spring",
          x: slot.x,
          y: slot.y,
          rippleColor: color,
        });
        if (showGuide) spawnGuideForEl(slot.el, color, true);
      });
    };

    const rootW = rootRef.current?.clientWidth ?? 1200;
    const isNarrow = rootW < 768;
    const cx = Math.round(rootW / 2);
    const cy = Math.round(
      typeof window !== "undefined" ? window.innerHeight * 0.43 : 340
    );

    // STAGE 0 (0ms): Completely Blank Canvas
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
        x: cx - 200,
        y: cy + 190,
        visible: true,
        scale: 1,
        opacity: 1,
        tool: "arrow",
        syncMode: "spring",
      };
      setCursors(init);
    });

    // STAGE 1 (140ms): ONE solo cursor travels to exact center of screen
    after(140, () => {
      setCursor("origin", {
        x: cx,
        y: cy,
        visible: true,
        scale: 1.08,
        opacity: 1,
        tool: "arrow",
        syncMode: "spring",
      });
    });

    // STAGE 2 (820ms): ALL 8 CURSORS EMERGE OUT OF THAT ONE CURSOR AT ONE POINT (cx, cy)!
    after(820, () => {
      spawnRipple(cx, cy, "#0D99FF", true);
      spawnRipple(cx, cy, "#E8467C", true);

      // Stack every cursor at exact (cx, cy) right inside the origin cursor
      setCursors((prev) => {
        const next = { ...prev };
        dharamveerData.swarmAgents.forEach((a) => {
          next[a.id] = {
            x: cx,
            y: cy,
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

    // STAGE 2B (920ms): Erupt radially outward from (cx, cy) while origin holds momentarily then fades
    after(920, () => {
      const ring = isNarrow ? 105 : 175;
      dharamveerData.swarmAgents.forEach((a, idx) => {
        const angle = (idx / dharamveerData.swarmAgents.length) * Math.PI * 2;
        const tx = Math.round(cx + Math.cos(angle) * ring);
        const ty = Math.round(cy + Math.sin(angle) * ring);
        after(idx * 28, () => {
          spawnTrail(cx, cy, tx, ty, a.color, 650);
          setCursor(a.id, {
            x: tx,
            y: ty,
            visible: true,
            scale: 1,
            opacity: 1,
            tool: a.tool,
            syncMode: "emerge",
          });
        });
      });

      after(360, () => {
        setCursor("origin", {
          visible: false,
          scale: 0.3,
          opacity: 0,
        });
      });
    });

    // STAGE 3A (1350ms): Dramatic Photo Drag into visibility
    after(1350, () => {
      dragPieceWithCursor(
        "maya",
        "heroPhoto",
        "hero-photo",
        320,
        -140,
        "#E8467C",
        true
      );
    });

    // STAGE 3B (1420ms): Linus types "Dharamveer A", Grace draws blue underline
    after(1420, () => {
      const titleSlot = measureSlot("hero-title", 0.08, 0.58);
      if (titleSlot) {
        setCursor("linus", {
          x: titleSlot.x,
          y: titleSlot.y,
          visible: true,
          scale: 1,
          opacity: 1,
          tool: "ibeam",
          rippleColor: "#0D99FF",
          syncMode: "spring",
        });
      }
      onSetHeroTyping({ nameCaretOn: true });

      let i = 0;
      const stepName = () => {
        i += 1;
        onSetHeroTyping({
          typedHeroName: FULL_NAME.slice(0, i),
          nameCaretOn: i < FULL_NAME.length,
        });
        if (titleSlot) {
          setCursor("linus", {
            x: titleSlot.x + Math.min(i * 19, 230),
            y: titleSlot.y,
            tool: "ibeam",
            syncMode: "spring",
          });
        }
        if (i < FULL_NAME.length) {
          after(52, stepName);
        } else {
          const penSlot = measureSlot("hero-pen", 0.96, 0.5);
          if (penSlot) {
            setCursor("grace", {
              x: penSlot.x,
              y: penSlot.y,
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

    // STAGE 3C (1550ms): Ada drags Availability Badge + Action Links across
    after(1550, () => {
      dragPieceWithCursor(
        "ada",
        "heroBadge",
        "hero-badge",
        -220,
        -110,
        "#F24E1E",
        false
      );

      after(980, () => {
        dragPieceWithCursor(
          "ada",
          "heroCta",
          "hero-cta",
          -280,
          135,
          "#F24E1E",
          false
        );
      });
    });

    // STAGE 3D (2180ms): Hedy types role tagline & drops bio summary
    after(2180, () => {
      const roleSlot = measureSlot("hero-role", 0.12, 0.5);
      if (roleSlot) {
        setCursor("hedy", {
          x: roleSlot.x,
          y: roleSlot.y,
          visible: true,
          scale: 1,
          opacity: 1,
          tool: "ibeam",
          syncMode: "spring",
        });
      }
      onSetHeroTyping({ roleCaretOn: true });

      let j = 0;
      const stepRole = () => {
        j += 2;
        onSetHeroTyping({
          typedHeroRole: FULL_ROLE.slice(0, j),
          roleCaretOn: j < FULL_ROLE.length,
        });
        if (j < FULL_ROLE.length) {
          after(22, stepRole);
        } else {
          onSetHeroTyping({
            typedHeroRole: FULL_ROLE,
            roleCaretOn: false,
            heroSelectionFlash: true,
          });
          onSetPiece("heroSummary", "landed");
          after(620, () => {
            onSetHeroTyping({ heroSelectionFlash: false });
          });
        }
      };
      stepRole();
    });

    // STAGE 3E (2350ms): Ken drags dharamveer.json card across from right
    after(2350, () => {
      dragPieceWithCursor(
        "ken",
        "heroSpec",
        "hero-spec",
        290,
        140,
        "#F59E0B",
        true
      );
    });

    // STAGE 3F (2750ms): Alan & Tim drag both Sticky Notes up into place
    after(2750, () => {
      dragPieceWithCursor(
        "alan",
        "heroNote1",
        "hero-note-1",
        -190,
        190,
        "#10B981",
        false
      );
      after(180, () => {
        dragPieceWithCursor(
          "tim",
          "heroNote2",
          "hero-note-2",
          210,
          190,
          "#6366F1",
          false
        );
      });
    });

    // STAGE 4 (4300ms): Frame & Toolbar land cleanly
    after(4300, () => {
      builtSectionsRef.current.add("hero");
      onSetPiece("heroFrame", "landed");
      onSetToolbarVisible(true);
      onHighlightTarget(null);
    });

    // STAGE 5 (4450ms): ALL 8 CURSORS FLY INTO RECYCLE BIN, THEN RECYCLE BIN DISAPPEARS!
    sendCursorsToRecycleBin(
      dharamveerData.swarmAgents.map((a) => a.id),
      4450
    );

    // SCROLL-TRIGGERED SECTION EMERGENCE + DRAGS + RECYCLE BIN CLEANUP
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
        }>
      > = {
        experience: [
          {
            agent: "ada",
            piece: "exp0",
            target: "exp-0",
            dx: -240,
            dy: 90,
            color: "#F24E1E",
          },
          {
            agent: "linus",
            piece: "exp1",
            target: "exp-1",
            dx: 240,
            dy: 90,
            color: "#0D99FF",
          },
        ],
        projects: [
          {
            agent: "maya",
            piece: "proj0",
            target: "proj-0",
            dx: -240,
            dy: -80,
            color: "#E8467C",
          },
          {
            agent: "linus",
            piece: "proj1",
            target: "proj-1",
            dx: 240,
            dy: -80,
            color: "#0D99FF",
          },
          {
            agent: "grace",
            piece: "proj2",
            target: "proj-2",
            dx: -240,
            dy: 110,
            color: "#7C3AED",
          },
          {
            agent: "alan",
            piece: "proj3",
            target: "proj-3",
            dx: 240,
            dy: 110,
            color: "#10B981",
          },
        ],
        skills: [
          {
            agent: "ken",
            piece: "skillLc",
            target: "skill-lc",
            dx: -240,
            dy: 85,
            color: "#F59E0B",
          },
          {
            agent: "hedy",
            piece: "skillStack",
            target: "skill-stack",
            dx: 240,
            dy: 85,
            color: "#06B6D4",
          },
          {
            agent: "maya",
            piece: "skillEdu",
            target: "skill-edu",
            dx: -180,
            dy: 130,
            color: "#E8467C",
          },
          {
            agent: "ada",
            piece: "skillAwards",
            target: "skill-awards",
            dx: 0,
            dy: 150,
            color: "#F24E1E",
          },
          {
            agent: "tim",
            piece: "skillCerts",
            target: "skill-certs",
            dx: 180,
            dy: 130,
            color: "#6366F1",
          },
        ],
        contact: [
          {
            agent: "maya",
            piece: "contactInfo",
            target: "contact-info",
            dx: -220,
            dy: 90,
            color: "#E8467C",
          },
          {
            agent: "linus",
            piece: "contactForm",
            target: "contact-form",
            dx: 220,
            dy: 90,
            color: "#0D99FF",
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

        // 1 cursor lands at section center -> all worker cursors emerge out of it!
        setCursor("origin", {
          x: sx,
          y: sy,
          visible: true,
          scale: 1,
          opacity: 1,
          tool: "arrow",
          syncMode: "spring",
        });

        after(260, () => {
          spawnRipple(sx, sy, "#0D99FF", true);
          onSetPiece(headerPieceFor[secId], "landed");

          const recipe = sectionRecipes[secId];
          recipe.forEach((item) => {
            setCursor(item.agent, {
              x: sx,
              y: sy,
              visible: true,
              scale: 0.25,
              opacity: 0.95,
              tool: "grab",
              syncMode: "emerge",
            });
          });

          after(110, () => {
            setCursor("origin", { visible: false, scale: 0.3, opacity: 0 });
            recipe.forEach((item, idx) => {
              after(idx * 70, () => {
                dragPieceWithCursor(
                  item.agent,
                  item.piece,
                  item.target,
                  item.dx,
                  item.dy,
                  item.color,
                  idx < 2
                );
              });
            });

            // Once all cards in this section are dropped, swallow cursors into Recycle Bin -> vanish!
            const finishDelay = recipe.length * 70 + 1450;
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
        {/* Vector Emergence & Drag Trajectory Dashed Trails + Alignment Guides */}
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
                opacity="0.55"
              />
              <line
                x1={Math.max(0, g.x - 40)}
                y1={g.y}
                x2={g.x + g.w + 24}
                y2={g.y}
                stroke={g.color}
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.55"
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
                    x={g.x + g.w / 2 - 34}
                    y={g.y + g.h + 4}
                    width="68"
                    height="18"
                    rx="4"
                    fill={g.color}
                  />
                  <text
                    x={g.x + g.w / 2}
                    y={g.y + g.h + 17}
                    fill="#FFFFFF"
                    fontSize="11"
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
              initial={{ opacity: 0.85, scale: 0.2 }}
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

        {/* Nameless Colored Cursors */}
        {cursorsEnabled &&
          !prefersReducedMotion &&
          [SOLO_ORIGIN, ...dharamveerData.swarmAgents].map((agent) => {
            const pose = cursors[agent.id];
            if (!pose?.visible) return null;

            const transition =
              pose.syncMode === "drag"
                ? { duration: 1.05, ease: [0.2, 0.95, 0.3, 1] as const }
                : pose.syncMode === "bin"
                  ? { duration: 0.45, ease: [0.4, 0, 0.85, 0.6] as const }
                  : pose.syncMode === "emerge"
                    ? {
                        type: "spring" as const,
                        stiffness: 185,
                        damping: 18,
                        mass: 0.55,
                      }
                    : {
                        x: {
                          type: "spring" as const,
                          stiffness: 165,
                          damping: 20,
                          mass: 0.6,
                        },
                        y: {
                          type: "spring" as const,
                          stiffness: 165,
                          damping: 20,
                          mass: 0.6,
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
                  x: pose.x,
                  y: pose.y,
                }}
                animate={{
                  opacity: pose.opacity,
                  scale: pose.scale,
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

      {/* Animated Recycle Bin Finale (swallows all cursors, then vanishes) */}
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
            className="pointer-events-none fixed right-6 bottom-6 z-50 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200/90 bg-white/95 shadow-2xl backdrop-blur-md"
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
      {/* Hinged Lid */}
      <motion.g
        animate={lidOpen ? { rotate: -26, y: -3, x: -2 } : { rotate: 0, y: 0, x: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 18 }}
        style={{ originX: "9px", originY: "11px" }}
      >
        <path
          d="M14 7.5C14 6.67 14.67 6 15.5 6H20.5C21.33 6 22 6.67 22 7.5V9.5H14V7.5Z"
          stroke="#121417"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M8 9.5H28"
          stroke="#121417"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Bin Body */}
      <path
        d="M10.5 11.5H25.5L24.1 27.6C23.98 28.95 22.85 30 21.5 30H14.5C13.15 30 12.02 28.95 11.9 27.6L10.5 11.5Z"
        fill="#F4F6FA"
        stroke="#121417"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M15 16V25M18 16V25M21 16V25"
        stroke="#0D99FF"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SwarmCursorIcon({ tool, color }: { tool: CursorTool; color: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      className="drop-shadow-[0_2px_5px_rgba(0,0,0,0.24)]"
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
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="1.6"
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
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {tool === "grab" && (
        <path
          d="M9 11.5V6.5a1.2 1.2 0 0 1 2.4 0v4m0-2.5V5.5a1.2 1.2 0 0 1 2.4 0V11m0-2.2V6.8a1.2 1.2 0 0 1 2.4 0v5.7m0-3.2a1.2 1.2 0 0 1 2.3.5v4.4a5.2 5.2 0 0 1-5.2 5.3h-1.2a4.6 4.6 0 0 1-4-2.3l-1.9-3.2a1.2 1.2 0 0 1 2-1.3L9 14"
          fill="#FFFFFF"
          stroke={color}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {tool === "arrow" && (
        <path
          d="M4.6 3.9C4.2 3.1 4.9 2.4 5.7 2.8L20.6 9.4C21.5 9.8 21.4 11.1 20.4 11.3L13.9 12.9C13.4 13 13 13.4 12.9 13.9L11.3 20.4C11.1 21.4 9.8 21.5 9.4 20.6L4.6 3.9Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
