"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import type { SectionId } from "./SwarmContext";

interface CanvasToolbarProps {
  chromeVisible: boolean;
}

const NAV_LINKS: Array<{ href: string; id: SectionId; label: string }> = [
  { href: "#hero", id: "hero", label: "Home" },
  { href: "#experience", id: "experience", label: "Experience" },
  { href: "#projects", id: "projects", label: "Projects" },
  { href: "#skills", id: "skills", label: "Skills" },
  { href: "#contact", id: "contact", label: "Contact" },
];

export function CanvasToolbar({ chromeVisible }: CanvasToolbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<SectionId>("hero");
  const [hoveredId, setHoveredId] = useState<SectionId | null>(null);

  const navRef = useRef<HTMLElement | null>(null);
  const clickLockUntilRef = useRef<number>(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(
        maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0
      );

      if (performance.now() < clickLockUntilRef.current) return;

      const probeY = y + 180;
      let current: SectionId = "hero";
      for (const item of NAV_LINKS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= probeY) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: SectionId
  ) => {
    clickLockUntilRef.current = performance.now() + 700;
    setActiveSection(id);
    setMobileMenuOpen(false);
    if (id === "hero") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", "#hero");
    }
  };

  const handleNavPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const navEl = navRef.current;
    if (!navEl) return;
    const rect = navEl.getBoundingClientRect();
    navEl.style.setProperty("--nav-mx", `${Math.round(e.clientX - rect.left)}px`);
    navEl.style.setProperty("--nav-my", `${Math.round(e.clientY - rect.top)}px`);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        chromeVisible && scrolled
          ? "border-b border-white/[0.09] bg-[#0b0c10]/75 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between gap-5 px-4 py-5 sm:px-6">
        {/* Brand Wordmark (iOS App Icon Squircle) */}
        <div data-drag-slot="navBrand" className="min-w-0 shrink-0">
          <a
            href="#hero"
            onClick={(e) => handleNavClick(e, "hero")}
            data-drag-el="navBrand"
            data-built="false"
            className="group/brand inline-flex items-center gap-3 min-w-0 transition-transform active:scale-[0.97]"
          >
            <span className="ios-icon flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 bg-gradient-to-br from-red-500 to-zinc-800 font-display text-sm font-bold text-white shadow-[0_10px_26px_rgba(220,38,38,0.28)] transition-all duration-300 group-hover/brand:border-red-400/50 group-hover/brand:shadow-[0_12px_30px_rgba(220,38,38,0.42)]">
              DA
            </span>
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-white transition-colors group-hover/brand:text-red-200 truncate">
              {dharamveerData.profile.name}
            </span>
          </a>
        </div>

        {/* Interactive Frosted iOS Squircle Navigation Bar */}
        <div data-drag-slot="navLinks" className="hidden lg:block">
          <nav
            ref={navRef}
            data-drag-el="navLinks"
            data-built="false"
            aria-label="Portfolio navigation"
            onMouseMove={handleNavPointerMove}
            onMouseLeave={() => setHoveredId(null)}
            className="ios-bar relative flex items-center gap-1.5 xl:gap-2.5 overflow-hidden border border-white/[0.12] bg-white/[0.055] px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_36px_rgba(0,0,0,0.4)] backdrop-blur-2xl"
          >
            <span
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(140px circle at var(--nav-mx, 50%) var(--nav-my, 50%), rgba(239, 68, 68, 0.15), rgba(255, 255, 255, 0.06) 45%, transparent 72%)",
                opacity: hoveredId ? 1 : 0,
              }}
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            />

            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              const isHovered = hoveredId === item.id;

              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id)}
                  onMouseEnter={() => setHoveredId(item.id)}
                  className={`ios-pill relative z-10 whitespace-nowrap px-4 xl:px-5 py-2 text-sm font-medium transition-transform duration-150 active:scale-[0.96] ${
                    isActive
                      ? "text-white"
                      : isHovered
                        ? "text-white"
                        : "text-zinc-300"
                  }`}
                >
                  {isHovered && !isActive && (
                    <motion.span
                      layoutId="nav-hover-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 32 }
                      }
                      aria-hidden="true"
                      className="ios-pill absolute inset-0 -z-10 border border-white/[0.08] bg-white/[0.07]"
                    />
                  )}

                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 360, damping: 30 }
                      }
                      aria-hidden="true"
                      className="ios-pill absolute inset-0 -z-10 border border-white/[0.15] bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_16px_rgba(220,38,38,0.16)]"
                    >
                      <span className="absolute bottom-1 left-1/2 h-[2px] w-5 -translate-x-1/2 rounded-full bg-gradient-to-r from-red-500 to-rose-400" />
                    </motion.span>
                  )}

                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right Primary iOS Squircle CTA + Mobile Toggle */}
        <div data-drag-slot="navActions" className="shrink-0">
          <div
            data-drag-el="navActions"
            data-built="false"
            className="flex items-center gap-2.5 shrink-0"
          >
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, "contact")}
              className="group/cta ios-pill hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap border border-red-400/35 bg-gradient-to-r from-red-600/90 to-rose-700/90 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(220,38,38,0.3)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:from-red-500 hover:to-rose-600 active:scale-[0.97]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="ios-icon inline-flex lg:hidden h-10 w-10 items-center justify-center border border-white/15 bg-white/[0.06] text-zinc-200 backdrop-blur-xl transition-transform hover:border-red-500/45 active:scale-[0.94]"
            >
              {mobileMenuOpen ? (
                <X className="h-4.5 w-4.5" />
              ) : (
                <Menu className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {chromeVisible && scrolled && (
        <div
          aria-hidden="true"
          style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
          className="h-[2px] w-full origin-left bg-gradient-to-r from-red-600 via-red-400 to-zinc-300/75"
        />
      )}

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mx-auto max-w-[1160px] px-4 pb-3.5 lg:hidden"
          >
            <nav
              aria-label="Mobile sections"
              className="ios-card flex flex-wrap gap-2 border border-white/10 bg-zinc-950/90 p-3 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.6)]"
            >
              {NAV_LINKS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`ios-pill border px-4 py-2 text-sm font-medium transition-all active:scale-[0.96] ${
                      isActive
                        ? "border-red-500/45 bg-red-500/15 text-white"
                        : "border-white/[0.09] bg-white/[0.05] text-zinc-200 hover:border-red-500/45 hover:bg-red-500/15 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
