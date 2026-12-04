"use client";

import React from "react";
import { BadgeCheck, Briefcase, Calendar, MapPin } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { CanvasFrame, CornerHandles } from "./CanvasFrame";
import { TypedText } from "./SwarmContext";

export function ExperienceSection() {
  return (
    <CanvasFrame
      id="experience"
      label="Frame 02 / Internship Experience"
      dimensions="2 verified internships"
    >
      <div className="p-4 sm:p-8 lg:p-10">
        <div data-drag-slot="expHeader" className="mb-8">
          <div
            data-drag-el="expHeader"
            data-built="false"
            className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <h2 className="min-h-[1.3em] text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                <TypedText
                  id="exp-heading"
                  text="Industry & Internship Experience"
                />
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Hands-on ERP customization and applied AI/NLP engineering.
              </p>
            </div>
            <span className="font-mono text-xs text-zinc-500">
              Dec 2025 – Feb 2026
            </span>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {dharamveerData.experiences.map((exp, idx) => {
            const dragId = `exp${idx}`;

            return (
              <div key={exp.id} data-drag-slot={dragId}>
                <article
                  data-drag-el={dragId}
                  data-built="false"
                  className="group/card relative flex h-full flex-col justify-between rounded-xl border border-white/[0.09] bg-zinc-900/65 p-5 sm:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition-colors hover:border-red-500/45 hover:bg-zinc-900/85"
                >
                  <CornerHandles color="#EF4444" />

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-red-400">
                        <Briefcase className="h-3.5 w-3.5" />
                        {exp.domain}
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-400">
                        <Calendar className="h-3 w-3" />
                        {exp.duration}
                      </span>
                    </div>

                    <h3 className="mt-3 min-h-[1.4em] text-lg font-semibold tracking-tight text-white">
                      <TypedText id={`exp-role-${idx}`} text={exp.role} />
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      <span className="font-medium text-zinc-200">
                        {exp.company}
                      </span>
                      <span className="text-zinc-600">·</span>
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                        <MapPin className="h-3 w-3" />
                        {exp.location}
                      </span>
                    </div>

                    {exp.projectTitle && (
                      <p className="mt-3 rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-200">
                        Internship Build: {exp.projectTitle}
                      </p>
                    )}

                    {exp.badge && (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-zinc-600/45 bg-zinc-800/75 px-2.5 py-1 text-xs font-medium text-zinc-200">
                        <BadgeCheck className="h-3.5 w-3.5 text-red-400" />
                        {exp.badge}
                      </p>
                    )}

                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-300">
                      {exp.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-3.5">
                    {exp.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </CanvasFrame>
  );
}
