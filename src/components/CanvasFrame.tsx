"use client";

import React from "react";
import type { SectionId } from "./SwarmContext";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  dragId?: string;
}

export function SectionWrapper({
  id,
  band = false,
  className = "",
  children,
}: {
  id: SectionId;
  band?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={`relative ${
        id === "hero" ? "scroll-mt-0" : "scroll-mt-24"
      } py-16 sm:py-24 ${
        band ? "border-y border-white/[0.06] bg-white/[0.02]" : ""
      } ${className}`}
    >
      <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6">
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  title,
  subtitle,
  dragId,
}: SectionHeaderProps) {
  return (
    <div data-drag-slot={dragId} className="mb-10 sm:mb-12">
      <div
        data-drag-el={dragId}
        data-built="false"
        className="flex flex-col gap-3"
      >
        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white">
          {title}
        </h2>
        <div className="h-[3px] w-14 rounded-full bg-gradient-to-r from-red-500 via-red-400 to-zinc-400" />
        {subtitle && (
          <p className="max-w-2xl text-sm sm:text-base text-zinc-400 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
