"use client";

import React, { useEffect, useRef } from "react";

interface ParticleNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  crimson: boolean;
  depth: number;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

/**
 * Dynamic full-viewport interactive constellation canvas inspired by modern
 * kinetic glass portfolios: drifting nodes, cursor-proximity light threads,
 * scroll parallax, and click ripple pulses — without any static wireframe mesh.
 */
export function PlexusBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const targetPointer = { x: -9999, y: -9999, active: false };
    const pointer = { x: -9999, y: -9999, active: false };
    let scrollOffset = window.scrollY;
    let smoothScroll = window.scrollY;

    const ripples: RippleWave[] = [];
    let nodes: ParticleNode[] = [];

    const createNodes = (w: number, h: number): ParticleNode[] => {
      const targetCount = Math.min(58, Math.max(24, Math.floor((w * h) / 25000)));
      const list: ParticleNode[] = [];
      for (let i = 0; i < targetCount; i++) {
        const angle = (i * 2.39996) % (Math.PI * 2);
        const speed = 0.14 + (i % 5) * 0.045;
        list.push({
          x: ((i * 7919) % 1000) * 0.001 * w,
          y: ((i * 104729) % 1000) * 0.001 * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: i % 4 === 0 ? 2.1 : 1.45,
          phase: (i * 0.73) % (Math.PI * 2),
          crimson: i % 3 === 0,
          depth: 0.25 + (i % 4) * 0.15,
        });
      }
      return list;
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes(width, height);
    };

    const handlePointerMove = (e: MouseEvent) => {
      targetPointer.x = e.clientX;
      targetPointer.y = e.clientY;
      if (!targetPointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      targetPointer.active = true;
    };

    const handlePointerLeave = () => {
      targetPointer.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (reduceMotion) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 210,
        alpha: 0.38,
      });
      if (ripples.length > 5) ripples.shift();

      // Gentle radial nudge on nearby nodes for tactile wave reaction
      for (const node of nodes) {
        const dyScrolled =
          ((node.y - smoothScroll * node.depth * 0.14) % height + height) %
          height;
        const dx = node.x - e.clientX;
        const dy = dyScrolled - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 4 && dist < 190) {
          const impulse = (1 - dist / 190) * 1.15;
          node.vx += (dx / dist) * impulse;
          node.vy += (dy / dist) * impulse;
        }
      }
    };

    const handleScroll = () => {
      scrollOffset = window.scrollY;
    };

    resizeCanvas();

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (targetPointer.active) {
        pointer.x += (targetPointer.x - pointer.x) * 0.16;
        pointer.y += (targetPointer.y - pointer.y) * 0.16;
        pointer.active = true;
      } else {
        pointer.active = false;
      }

      smoothScroll += (scrollOffset - smoothScroll) * 0.1;

      const timeSec = now * 0.001;
      const influenceRadius = 235;
      const linkRadius = 155;

      // Update positions gently
      if (!reduceMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;

          // Damping after click impulses back to calm drift speed
          const currentSpeed = Math.hypot(n.vx, n.vy);
          if (currentSpeed > 0.42) {
            n.vx *= 0.975;
            n.vy *= 0.975;
          }

          if (n.x < -30) n.x = width + 30;
          else if (n.x > width + 30) n.x = -30;

          if (n.y < -30) n.y = height + 30;
          else if (n.y > height + 30) n.y = -30;
        }
      }

      // Compute screen-space coords with subtle scroll parallax
      const screenCoords = nodes.map((n) => {
        const rawY = n.y - smoothScroll * n.depth * 0.14;
        const wrappedY = ((rawY % (height + 60)) + (height + 60)) % (height + 60) - 30;
        let pointerFactor = 0;
        if (pointer.active) {
          const d = Math.hypot(n.x - pointer.x, wrappedY - pointer.y);
          if (d < influenceRadius) {
            pointerFactor = 1 - d / influenceRadius;
          }
        }
        return { n, sx: n.x, sy: wrappedY, pointerFactor };
      });

      // Draw crisp cursor-reactive constellation connections (no global idle mesh)
      for (let i = 0; i < screenCoords.length; i++) {
        const a = screenCoords[i];
        if (a.pointerFactor <= 0.02) continue;

        // Filament directly toward cursor for close bright nodes
        if (pointer.active && a.pointerFactor > 0.18) {
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = a.n.crimson
            ? `rgba(239, 68, 68, ${(a.pointerFactor * 0.24).toFixed(3)})`
            : `rgba(212, 212, 216, ${(a.pointerFactor * 0.15).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }

        // Threads between nearby active nodes inside cursor halo
        for (let j = i + 1; j < screenCoords.length; j++) {
          const b = screenCoords[j];
          const maxFactor = Math.min(a.pointerFactor, b.pointerFactor);
          if (maxFactor <= 0.04) continue;

          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < linkRadius) {
            const lineAlpha =
              (1 - dist / linkRadius) * maxFactor * (a.n.crimson || b.n.crimson ? 0.36 : 0.2);
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.strokeStyle =
              a.n.crimson || b.n.crimson
                ? `rgba(239, 68, 68, ${lineAlpha.toFixed(3)})`
                : `rgba(228, 228, 231, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      // Draw ambient nodes
      for (const item of screenCoords) {
        const twinkle = 0.55 + 0.45 * Math.sin(timeSec * 1.4 + item.n.phase);
        const baseAlpha = item.n.crimson ? 0.18 : 0.14;
        const alpha = Math.min(
          0.9,
          baseAlpha + twinkle * 0.12 + item.pointerFactor * 0.58
        );
        const radius = item.n.radius + item.pointerFactor * 1.1;

        ctx.beginPath();
        ctx.arc(item.sx, item.sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = item.n.crimson
          ? `rgba(248, 113, 113, ${alpha.toFixed(3)})`
          : `rgba(228, 228, 231, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Draw click ripple rings
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += 5.2;
        rip.alpha *= 0.94;
        if (rip.alpha < 0.015 || rip.radius >= rip.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(239, 68, 68, ${rip.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (reduceMotion) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <canvas
      id="plexus-canvas"
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
