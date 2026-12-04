"use client";

import React from "react";
import type { SectionId } from "./SwarmContext";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  dragId?: string;
  action?: React.ReactNode;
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
      className={`relative scroll-mt-24 py-10 sm:py-14 ${
        band ? "border-y border-white/[0.06] bg-white/[0.02]" : ""
      } ${className}`}
    >
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  title,
  subtitle,
  dragId,
  action,
}: SectionHeaderProps) {
  return (
    <div data-drag-slot={dragId} className="mb-7 sm:mb-9">
      <div
        data-drag-el={dragId}
        data-built="false"
        className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
      >
        <div className="flex flex-col gap-2.5">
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
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
