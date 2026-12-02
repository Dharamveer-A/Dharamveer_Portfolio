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

interface CursorPose {
  x: number;
  y: number;
  visible: boolean;
  tool: CursorTool;
  bubble?: string;
  dragSynced?: boolean;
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
    origin: { x: 600, y: 360, visible: false, tool: "arrow" },
  };
  dharamveerData.swarmAgents.forEach((a) => {
    map[a.id] = { x: 600, y: 360, visible: false, tool: a.tool };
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
  chatOpen,
  onCloseChat,
  onPointerCoords,
}: SwarmEngineProps) {
  const prefersReducedMotion = useReducedMotion();
  const [cursors, setCursors] =
    useState<Record<string, CursorPose>>(createHiddenCursors);
  const [guides, setGuides] = useState<GuideRect[]>([]);
  const [ripples, setRipples] = useState<PingRipple[]>([]);
  const [visitorMouse, setVisitorMouse] = useState({
    x: -200,
    y: -200,
    active: false,
  });
  const [chatText, setChatText] = useState("");
  const [pinnedMessage, setPinnedMessage] = useState<string | null>(null);

  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const seqRef = useRef(1);
  const builtSectionsRef = useRef<Set<SectionId>>(new Set());

  const spawnRipple = (x: number, y: number, color: string, large = false) => {
    const id = seqRef.current++;
    setRipples((prev) => [...prev.slice(-8), { id, x, y, color, large }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 950);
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
      ...prev.slice(-5),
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
    }, 950);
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

  // Mouse tracking & interactive canvas click ripples
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const handleMove = (e: MouseEvent) => {
      const rr = root.getBoundingClientRect();
      setVisitorMouse({
        x: Math.round(e.clientX - rr.left),
        y: Math.round(e.clientY - rr.top),
        active: true,
      });
      onPointerCoords({
        x: Math.round(e.clientX),
        y: Math.round(e.clientY),
      });
    };

    const handleLeave = () => {
      setVisitorMouse((prev) => ({ ...prev, active: false }));
    };

    const handleClick = (e: MouseEvent) => {
      if (!cursorsEnabled) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, [data-no-ping]")) {
        return;
      }
      const rr = root.getBoundingClientRect();
      spawnRipple(
        Math.round(e.clientX - rr.left),
        Math.round(e.clientY - rr.top),
        "#0D99FF"
      );
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    root.addEventListener("click", handleClick);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      root.removeEventListener("click", handleClick);
    };
  }, [cursorsEnabled, onPointerCoords, rootRef]);

  useEffect(() => {
    if (!chatOpen) return;
    const t = window.setTimeout(() => chatInputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [chatOpen]);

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
        setCursors(createHiddenCursors());
        (["hero", "experience", "projects", "skills", "contact"] as SectionId[]).forEach(
          (id) => builtSectionsRef.current.add(id)
        );
      }, 0);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instantFinishTick, prefersReducedMotion]);

  // Main Choreography: Blank -> 1 Center Cursor -> Split into 8 -> Each drags/types 1 piece!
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
      if (rippleColor && posePatch.x !== undefined && posePatch.y !== undefined) {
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

    // Helper: Synchronized Cursor Drag of any PieceId from (dx, dy) -> (0, 0)
    const dragPieceWithCursor = (
      agentId: string,
      pieceId: PieceId,
      targetAttr: string,
      dx: number,
      dy: number,
      color: string,
      bubble?: string,
      showGuide = true
    ) => {
      const slot = measureSlot(targetAttr, 0.38, 0.28);
      if (!slot) {
        onSetPiece(pieceId, "landed");
        return;
      }

      // 1. Place piece at its staged offset (hidden -> staged) and fly cursor to pickup point
      const scale = (rootRef.current?.clientWidth ?? 1200) < 768 ? 0.45 : 1;
      const sx = Math.round(dx * scale);
      const sy = Math.round(dy * scale);

      onSetPiece(pieceId, "staged");
      setCursor(agentId, {
        x: slot.x + sx,
        y: slot.y + sy,
        visible: true,
        tool: "grab",
        bubble,
        dragSynced: false,
      });

      // 2. Carry piece + cursor together cleanly over 920ms cubic-bezier(0.22, 1, 0.36, 1)
      after(260, () => {
        onSetPiece(pieceId, "landed");
        setCursor(agentId, {
          x: slot.x,
          y: slot.y,
          tool: "grab",
          bubble,
          dragSynced: true,
        });
      });

      // 3. Drop & flash alignment guide
      after(1200, () => {
        setCursor(agentId, {
          tool: "arrow",
          bubble: undefined,
          dragSynced: false,
          rippleColor: color,
        });
        if (showGuide) spawnGuideForEl(slot.el, color, true);
      });
    };

    // Compute exact center of initial viewport relative to rootRef
    const rootW = rootRef.current?.clientWidth ?? 1200;
    const isNarrow = rootW < 768;
    const cx = Math.round(rootW / 2);
    const cy = Math.round(
      (typeof window !== "undefined" ? window.innerHeight * 0.42 : 340)
    );

    // STAGE 0 (0ms): Completely Blank Canvas, solo cursor spawns off-screen
    after(30, () => {
      onSetToolbarVisible(false);
      onSetHeroTyping({
        typedHeroName: "",
        typedHeroRole: "",
        nameCaretOn: false,
        roleCaretOn: false,
        heroSelectionFlash: false,
        heroPenDrawn: false,
      });
      const hidden = createHiddenCursors();
      hidden.origin = {
        x: cx - 180,
        y: cy + 160,
        visible: true,
        tool: "arrow",
      };
      setCursors(hidden);
    });

    // STAGE 1 (160ms): Single solo cursor glides to EXACT CENTER of blank screen
    after(160, () => {
      setCursor("origin", {
        x: cx,
        y: cy,
        visible: true,
        tool: "arrow",
      });
    });

    // STAGE 2 (880ms): Center click + DIVIDES INTO MANY CURSORS from (cx, cy)!
    after(880, () => {
      spawnRipple(cx, cy, "#0D99FF", true);
      spawnRipple(cx, cy, "#7C3AED", true);
      setCursor("origin", { visible: false, bubble: undefined });

      // Spawn all 8 cursors at exact center (cx, cy) first!
      const splitStart: Record<string, CursorPose> = {
        origin: { x: cx, y: cy, visible: false, tool: "arrow" },
      };
      dharamveerData.swarmAgents.forEach((a) => {
        splitStart[a.id] = { x: cx, y: cy, visible: true, tool: a.tool };
      });
      setCursors(splitStart);
    });

    // STAGE 2B (960ms): Burst radially outward from center toward their tasks!
    after(960, () => {
      const ring = isNarrow ? 90 : 145;
      dharamveerData.swarmAgents.forEach((a, idx) => {
        const angle = (idx / dharamveerData.swarmAgents.length) * Math.PI * 2;
        setCursor(a.id, {
          x: Math.round(cx + Math.cos(angle) * ring),
          y: Math.round(cy + Math.sin(angle) * ring),
          visible: true,
          tool: a.tool,
        });
      });
    });

    // STAGE 3A (1350ms): Grab cursor drags Dharamveer's Photo into visibility
    after(1350, () => {
      dragPieceWithCursor(
        "maya",
        "heroPhoto",
        "hero-photo",
        170,
        -85,
        "#E8467C",
        undefined,
        true
      );
    });

    // STAGE 3B (1450ms): Linus (I-beam) lands at headline & TYPES "Dharamveer A"
    after(1450, () => {
      const titleSlot = measureSlot("hero-title", 0.12, 0.55);
      if (titleSlot) {
        setCursor("linus", {
          x: titleSlot.x,
          y: titleSlot.y,
          tool: "ibeam",
          rippleColor: "#0D99FF",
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
            x: titleSlot.x + Math.min(i * 18, 220),
            y: titleSlot.y,
            tool: "ibeam",
          });
        }
        if (i < FULL_NAME.length) {
          after(55, stepName);
        } else {
          // Grace (Pen) draws blue underline right after name finishes typing!
          const penSlot = measureSlot("hero-pen", 0.95, 0.5);
          if (penSlot) {
            setCursor("grace", {
              x: penSlot.x,
              y: penSlot.y,
              tool: "pen",
            });
          }
          onSetHeroTyping({ heroPenDrawn: true });
        }
      };
      stepName();
    });

    // STAGE 3C (1750ms): Ada drops Availability Badge + CTAs
    after(1750, () => {
      const badgeSlot = measureSlot("hero-badge", 0.85, 0.5);
      onSetPiece("heroBadge", "landed");
      if (badgeSlot) {
        setCursor("ada", {
          x: badgeSlot.x,
          y: badgeSlot.y,
          tool: "cross",
          rippleColor: "#F24E1E",
        });
        spawnGuideForEl(badgeSlot.el, "#F24E1E", false);
      }

      after(750, () => {
        dragPieceWithCursor(
          "ada",
          "heroCta",
          "hero-cta",
          -105,
          48,
          "#F24E1E",
          undefined,
          false
        );
      });
    });

    // STAGE 3D (2250ms): Hedy (I-beam) TYPES role tagline & reveals summary
    after(2250, () => {
      const roleSlot = measureSlot("hero-role", 0.15, 0.5);
      if (roleSlot) {
        setCursor("hedy", {
          x: roleSlot.x,
          y: roleSlot.y,
          tool: "ibeam",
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

    // STAGE 3E (2600ms): Grab cursor drags dharamveer.json Spec Card in from bottom-right
    after(2600, () => {
      dragPieceWithCursor(
        "ken",
        "heroSpec",
        "hero-spec",
        140,
        80,
        "#F59E0B",
        undefined,
        true
      );
    });

    // STAGE 3F (3150ms): Alan & Tim each drag in one Sticky Note!
    after(3150, () => {
      dragPieceWithCursor(
        "alan",
        "heroNote1",
        "hero-note-1",
        -100,
        75,
        "#10B981",
        undefined,
        false
      );
      after(200, () => {
        dragPieceWithCursor(
          "tim",
          "heroNote2",
          "hero-note-2",
          100,
          75,
          "#6366F1",
          undefined,
          false
        );
      });
    });

    // STAGE 4 (4400ms): Frame chrome & Top Toolbar glide in cleanly; Hero done!
    after(4400, () => {
      builtSectionsRef.current.add("hero");
      onSetPiece("heroFrame", "landed");
      onSetToolbarVisible(true);
      onHighlightTarget(null);

      // Keep 3 subtle Design Mode cursors resting peacefully in outer margins
      const heroR = measureSlot("hero-frame", 0.96, 0.14);
      const heroL = measureSlot("hero-frame", 0.03, 0.88);
      setCursors((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((k) => {
          next[k] = { ...next[k], visible: false, bubble: undefined, dragSynced: false };
        });
        if (heroR) {
          next.maya = {
            x: heroR.x,
            y: heroR.y,
            visible: true,
            tool: "arrow",
          };
          next.grace = {
            x: heroR.x - 10,
            y: heroR.y + 130,
            visible: true,
            tool: "arrow",
          };
        }
        if (heroL) {
          next.linus = {
            x: heroL.x,
            y: heroL.y,
            visible: true,
            tool: "arrow",
          };
        }
        return next;
      });
    });

    // SCROLL-TRIGGERED CENTER-SPLIT ASSEMBLY FOR LOWER SECTIONS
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
            dx: -110,
            dy: 55,
            color: "#F24E1E",
          },
          {
            agent: "linus",
            piece: "exp1",
            target: "exp-1",
            dx: 110,
            dy: 55,
            color: "#0D99FF",
          },
        ],
        projects: [
          {
            agent: "maya",
            piece: "proj0",
            target: "proj-0",
            dx: -110,
            dy: -45,
            color: "#E8467C",
          },
          {
            agent: "linus",
            piece: "proj1",
            target: "proj-1",
            dx: 110,
            dy: -45,
            color: "#0D99FF",
          },
          {
            agent: "grace",
            piece: "proj2",
            target: "proj-2",
            dx: -110,
            dy: 65,
            color: "#7C3AED",
          },
          {
            agent: "alan",
            piece: "proj3",
            target: "proj-3",
            dx: 110,
            dy: 65,
            color: "#10B981",
          },
        ],
        skills: [
          {
            agent: "ken",
            piece: "skillLc",
            target: "skill-lc",
            dx: -110,
            dy: 45,
            color: "#F59E0B",
          },
          {
            agent: "hedy",
            piece: "skillStack",
            target: "skill-stack",
            dx: 110,
            dy: 45,
            color: "#06B6D4",
          },
          {
            agent: "maya",
            piece: "skillEdu",
            target: "skill-edu",
            dx: -80,
            dy: 70,
            color: "#E8467C",
          },
          {
            agent: "ada",
            piece: "skillAwards",
            target: "skill-awards",
            dx: 0,
            dy: 80,
            color: "#F24E1E",
          },
          {
            agent: "tim",
            piece: "skillCerts",
            target: "skill-certs",
            dx: 80,
            dy: 70,
            color: "#6366F1",
          },
        ],
        contact: [
          {
            agent: "maya",
            piece: "contactInfo",
            target: "contact-info",
            dx: -100,
            dy: 50,
            color: "#E8467C",
          },
          {
            agent: "linus",
            piece: "contactForm",
            target: "contact-form",
            dx: 100,
            dy: 50,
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

        // 1 cursor lands at section center -> splits into the section's worker cursors
        setCursor("origin", {
          x: sx,
          y: sy,
          visible: true,
          tool: "arrow",
        });

        after(260, () => {
          spawnRipple(sx, sy, "#0D99FF", true);
          setCursor("origin", { visible: false });
          onSetPiece(headerPieceFor[secId], "landed");

          const recipe = sectionRecipes[secId];
          recipe.forEach((item) => {
            setCursor(item.agent, {
              x: sx,
              y: sy,
              visible: true,
              tool: "grab",
              dragSynced: false,
            });
          });

          after(80, () => {
            recipe.forEach((item, idx) => {
              after(idx * 90, () => {
                dragPieceWithCursor(
                  item.agent,
                  item.piece,
                  item.target,
                  item.dx,
                  item.dy,
                  item.color,
                  undefined,
                  idx < 2
                );
              });
            });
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

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatText.trim();
    if (trimmed) {
      setPinnedMessage(trimmed);
      if (visitorMouse.active) {
        spawnRipple(visitorMouse.x, visitorMouse.y, "#0D99FF");
      }
      window.setTimeout(() => {
        setPinnedMessage((cur) => (cur === trimmed ? null : cur));
      }, 4200);
    }
    setChatText("");
    onCloseChat();
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
    >
      {/* Dynamic Snap Guides & Dimensions */}
      <svg className="absolute inset-0 h-full w-full overflow-visible">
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

      {/* Click & Split Ping Ripples */}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.8, scale: 0.2 }}
            animate={{ opacity: 0, scale: r.large ? 4.4 : 2.5 }}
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

      {/* Solo Origin Cursor + 8 Split Collaborator Cursors */}
      {cursorsEnabled &&
        !prefersReducedMotion &&
        [SOLO_ORIGIN, ...dharamveerData.swarmAgents].map((agent) => {
          const pose = cursors[agent.id];
          if (!pose?.visible) return null;

          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, scale: 0.45, x: pose.x, y: pose.y }}
              animate={{
                opacity: 1,
                scale: 1,
                x: pose.x,
                y: pose.y,
              }}
              transition={
                pose.dragSynced
                  ? {
                      duration: 0.92,
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : {
                      x: { type: "spring", stiffness: 150, damping: 20, mass: 0.65 },
                      y: { type: "spring", stiffness: 150, damping: 20, mass: 0.65 },
                      scale: { type: "spring", stiffness: 280, damping: 20 },
                      opacity: { duration: 0.18 },
                    }
              }
              className="absolute top-0 left-0 will-change-transform"
            >
              <SwarmCursorIcon tool={pose.tool} color={agent.color} />
            </motion.div>
          );
        })}

      {/* Visitor Interactive Cursor Chat (`/` shortcut) */}
      {visitorMouse.active && (chatOpen || pinnedMessage) && (
        <motion.div
          animate={{ x: visitorMouse.x + 14, y: visitorMouse.y + 14 }}
          transition={{ type: "spring", stiffness: 520, damping: 34, mass: 0.3 }}
          className="absolute top-0 left-0 z-50 will-change-transform"
        >
          {chatOpen ? (
            <form
              onSubmit={handleChatSubmit}
              className="pointer-events-auto flex items-center gap-1.5 rounded-full rounded-tl-sm bg-[#0D99FF] px-3 py-1.5 text-xs text-white shadow-xl"
            >
              <span className="font-semibold text-white/90">You:</span>
              <input
                ref={chatInputRef}
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setChatText("");
                    onCloseChat();
                  }
                }}
                placeholder="Type a note... (Enter)"
                maxLength={48}
                className="w-40 bg-transparent text-xs text-white placeholder:text-white/75 focus:outline-none"
              />
            </form>
          ) : (
            pinnedMessage && (
              <div className="rounded-full rounded-tl-sm bg-[#0D99FF] px-3 py-1 text-xs font-medium text-white shadow-lg whitespace-nowrap">
                You: {pinnedMessage}
              </div>
            )
          )}
        </motion.div>
      )}
    </div>
  );
}

function SwarmCursorIcon({ tool, color }: { tool: CursorTool; color: string }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
    >
      {tool === "cross" && (
        <>
          <path
            d="M12 3V21M3 12H21"
            stroke={color}
            strokeWidth="2.1"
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
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
      {tool === "pen" && (
        <path
          d="M4 20L8.2 18.8L19 8L16 5L5.2 15.8L4 20Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
      {tool === "grab" && (
        <path
          d="M9 11.5V6.5a1.2 1.2 0 0 1 2.4 0v4m0-2.5V5.5a1.2 1.2 0 0 1 2.4 0V11m0-2.2V6.8a1.2 1.2 0 0 1 2.4 0v5.7m0-3.2a1.2 1.2 0 0 1 2.3.5v4.4a5.2 5.2 0 0 1-5.2 5.3h-1.2a4.6 4.6 0 0 1-4-2.3l-1.9-3.2a1.2 1.2 0 0 1 2-1.3L9 14"
          fill="#FFFFFF"
          stroke={color}
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {tool === "arrow" && (
        <path
          d="M4.6 3.9C4.2 3.1 4.9 2.4 5.7 2.8L20.6 9.4C21.5 9.8 21.4 11.1 20.4 11.3L13.9 12.9C13.4 13 13 13.4 12.9 13.9L11.3 20.4C11.1 21.4 9.8 21.5 9.4 20.6L4.6 3.9Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
