"use client";

import React from "react";
import { BadgeCheck, Briefcase, Calendar, MapPin } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { CanvasFrame, CornerHandles } from "./CanvasFrame";
import { useSwarm } from "./SwarmContext";

export function ExperienceSection() {
  const { pieces } = useSwarm();

  return (
    <CanvasFrame
      id="experience"
      framePiece="expHeader"
      label="Frame 02 / Internship Experience"
      dimensions="2 verified internships"
    >
      <div className="p-4 sm:p-8 lg:p-10">
        <div
          className={`mb-8 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between transition-opacity duration-500 ${
            pieces.expHeader === "landed" ? "opacity-100" : "opacity-0"
          }`}
        >
          <div>
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
              Industry & Internship Experience
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Hands-on ERP customization and applied AI/NLP engineering.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500">
            Dec 2025 – Feb 2026
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {dharamveerData.experiences.map((exp, idx) => {
            const pieceId = idx === 0 ? "exp0" : "exp1";
            const dx = idx === 0 ? "-480px" : "480px";

            return (
              <div key={exp.id} data-cursor-target={`exp-${idx}`}>
                <article
                  data-piece={pieces[pieceId]}
                  style={
                    {
                      "--dx": dx,
                      "--dy": "200px",
                      "--rot": idx === 0 ? "-7deg" : "7deg",
                    } as React.CSSProperties
                  }
                  className="drag-piece group/card relative flex h-full flex-col justify-between rounded-xl border border-white/[0.08] bg-[#131822] p-5 sm:p-6 hover:border-sky-400/50 hover:bg-[#161C28]"
                >
                  <CornerHandles
                    visible={pieces[pieceId] === "staged"}
                    color="#38BDF8"
                  />

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-sky-400">
                        <Briefcase className="h-3.5 w-3.5" />
                        {exp.domain}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Calendar className="h-3 w-3" />
                        {exp.duration}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-semibold tracking-tight text-white">
                      {exp.role}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      <span className="font-medium text-slate-200">
                        {exp.company}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3 w-3" />
                        {exp.location}
                      </span>
                    </div>

                    {exp.projectTitle && (
                      <p className="mt-3 rounded-lg border border-sky-400/25 bg-sky-400/10 px-3 py-1.5 text-xs font-medium text-sky-200">
                        Internship Build: {exp.projectTitle}
                      </p>
                    )}

                    {exp.badge && (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                        <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
                        {exp.badge}
                      </p>
                    )}

                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-300">
                      {exp.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/[0.07] pt-3.5">
                    {exp.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-300"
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
