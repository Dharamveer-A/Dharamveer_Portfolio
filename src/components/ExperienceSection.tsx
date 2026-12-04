"use client";

import React from "react";
import { BadgeCheck, Calendar, MapPin } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { SectionHeading, SectionWrapper } from "./CanvasFrame";
import { TypedText } from "./SwarmContext";

export function ExperienceSection() {
  return (
    <SectionWrapper id="experience" band>
      <SectionHeading
        dragId="expHeader"
        title="Internship Experience"
        subtitle="Practical engineering terms spanning Odoo ERP backend customization and applied NLP analytics."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {dharamveerData.experiences.map((exp, idx) => {
          const dragId = `exp${idx}`;

          return (
            <div key={exp.id} data-drag-slot={dragId}>
              <article
                data-drag-el={dragId}
                data-built="false"
                className="glass-panel flex h-full flex-col justify-between rounded-[28px] p-6 sm:p-8 transition-all duration-300 hover:-translate-y-1 hover:border-red-500/40"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 font-medium text-red-300">
                      {exp.domain}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-zinc-400">
                      <Calendar className="h-3.5 w-3.5 text-red-400" />
                      {exp.duration}
                    </span>
                  </div>

                  <h3 className="mt-4 min-h-[1.35em] font-display text-xl font-bold tracking-tight text-white">
                    <TypedText id={`exp-role-${idx}`} text={exp.role} />
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="font-medium text-zinc-200">
                      {exp.company}
                    </span>
                    <span className="text-zinc-600">·</span>
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                      <MapPin className="h-3.5 w-3.5" />
                      {exp.location}
                    </span>
                  </div>

                  {exp.projectTitle && (
                    <p className="mt-3.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200">
                      Project: {exp.projectTitle}
                    </p>
                  )}

                  {exp.badge && (
                    <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-zinc-200">
                      <BadgeCheck className="h-3.5 w-3.5 text-red-400" />
                      {exp.badge}
                    </p>
                  )}

                  <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-zinc-300">
                    {exp.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-4">
                  {exp.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-white/[0.09] bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-300"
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
    </SectionWrapper>
  );
}
