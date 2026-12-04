"use client";

import React, { useEffect, useRef } from "react";

interface InteractiveGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

/**
 * VisionOS/iOS frosted container that illuminates smoothly beneath the user's
 * pointer without triggering React re-renders on mousemove.
 */
export function InteractiveGlass({
  children,
  className = "",
  onMouseMove,
  onMouseLeave,
  ...rest
}: InteractiveGlassProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${Math.round(e.clientX - r.left)}px`);
      el.style.setProperty("--gy", `${Math.round(e.clientY - r.top)}px`);
      el.setAttribute("data-hovered", "true");
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    cardRef.current?.setAttribute("data-hovered", "false");
    onMouseLeave?.(e);
  };

  return (
    <div
      ref={cardRef}
      data-hovered="false"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`group/glass relative ${className}`}
      {...rest}
    >
      <span
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(320px circle at var(--gx, 50%) var(--gy, 20%), rgba(239, 68, 68, 0.13), rgba(255, 255, 255, 0.055) 38%, transparent 72%)",
        }}
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-data-[hovered=true]/glass:opacity-100"
      />
      {children}
    </div>
  );
}

/**
 * Subtle viewport-wide ambient cursor aura across the portfolio background.
 */
export function PageSpotlight() {
  const spotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches) return;

    const handleMove = (e: MouseEvent) => {
      const el = spotRef.current;
      if (!el) return;
      el.style.setProperty("--px", `${Math.round(e.clientX)}px`);
      el.style.setProperty("--py", `${Math.round(e.clientY)}px`);
      el.style.opacity = "1";
    };

    const handleLeave = () => {
      if (spotRef.current) spotRef.current.style.opacity = "0";
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <div
      ref={spotRef}
      aria-hidden="true"
      style={{
        opacity: 0,
        background:
          "radial-gradient(520px circle at var(--px, 50%) var(--py, 35%), rgba(220, 38, 38, 0.085), rgba(255, 255, 255, 0.025) 45%, transparent 75%)",
      }}
      className="pointer-events-none fixed inset-0 z-[1] transition-opacity duration-500"
    />
  );
}
