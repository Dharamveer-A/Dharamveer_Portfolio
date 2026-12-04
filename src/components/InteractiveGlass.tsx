"use client";

import React, { useEffect, useRef } from "react";

interface InteractiveGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
}

/**
 * VisionOS/iOS frosted container that tracks pointer luminance, dynamic border
 * specular glare, and subtle 3D perspective tilt without triggering React
 * re-renders on pointermove.
 */
export function InteractiveGlass({
  children,
  className = "",
  tilt = true,
  onMouseMove,
  onMouseLeave,
  style,
  ...rest
}: InteractiveGlassProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canTiltRef = useRef(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    canTiltRef.current = fine && !reduce;
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      el.style.setProperty("--gx", `${Math.round(px)}px`);
      el.style.setProperty("--gy", `${Math.round(py)}px`);
      el.setAttribute("data-hovered", "true");

      if (tilt && canTiltRef.current && r.width > 0 && r.height > 0) {
        const nx = (px / r.width - 0.5) * 2;
        const ny = (py / r.height - 0.5) * 2;
        const rotY = (nx * 2.2).toFixed(2);
        const rotX = (-ny * 2.2).toFixed(2);
        el.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(0, -3px, 0)`;
        el.style.transition = "transform 80ms ease-out";
      }
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (el) {
      el.setAttribute("data-hovered", "false");
      if (tilt) {
        el.style.transform =
          "perspective(1200px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
        el.style.transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";
      }
    }
    onMouseLeave?.(e);
  };

  return (
    <div
      ref={cardRef}
      data-hovered="false"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={
        tilt
          ? {
              transformStyle: "preserve-3d",
              willChange: "transform",
              ...style,
            }
          : style
      }
      className={`group/glass relative ${className}`}
      {...rest}
    >
      {/* Dynamic inner pointer glow */}
      <span
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(360px circle at var(--gx, 50%) var(--gy, 20%), rgba(239, 68, 68, 0.15), rgba(255, 255, 255, 0.055) 42%, transparent 74%)",
        }}
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-data-[hovered=true]/glass:opacity-100"
      />
      {/* Dynamic border specular highlight following pointer */}
      <span
        aria-hidden="true"
        style={{
          padding: "1px",
          background:
            "radial-gradient(260px circle at var(--gx, 50%) var(--gy, 20%), rgba(248, 113, 113, 0.65), rgba(255, 255, 255, 0.22) 38%, transparent 72%)",
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
        }}
        className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] opacity-0 transition-opacity duration-300 group-data-[hovered=true]/glass:opacity-100"
      />
      {children}
    </div>
  );
}

/**
 * Smooth fluid-inertia viewport crimson aura following the cursor.
 */
export function PageSpotlight() {
  const spotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mq.matches || reduce.matches) return;

    let rafId = 0;
    let active = false;
    let tx = window.innerWidth * 0.5;
    let ty = window.innerHeight * 0.35;
    let cx = tx;
    let cy = ty;

    const tick = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      const el = spotRef.current;
      if (el) {
        el.style.setProperty("--px", `${Math.round(cx)}px`);
        el.style.setProperty("--py", `${Math.round(cy)}px`);
      }
      if (active || Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const handleMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      active = true;
      if (spotRef.current) spotRef.current.style.opacity = "1";
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const handleLeave = () => {
      active = false;
      if (spotRef.current) spotRef.current.style.opacity = "0";
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.cancelAnimationFrame(rafId);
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
          "radial-gradient(540px circle at var(--px, 50%) var(--py, 35%), rgba(220, 38, 38, 0.08), rgba(255, 255, 255, 0.025) 45%, transparent 75%)",
      }}
      className="pointer-events-none fixed inset-0 z-[1] transition-opacity duration-500"
    />
  );
}
