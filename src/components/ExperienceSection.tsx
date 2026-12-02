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
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-zinc-950 sm:text-3xl">
              Industry & Internship Experience
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              Hands-on ERP customization and applied AI/NLP engineering.
            </p>
          </div>
          <span className="font-mono text-xs text-zinc-400">
            Dec 2025 – Feb 2026
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {dharamveerData.experiences.map((exp, idx) => {
            const pieceId = idx === 0 ? "exp0" : "exp1";
            const dx = idx === 0 ? "-240px" : "240px";

            return (
              <div key={exp.id} data-cursor-target={`exp-${idx}`}>
                <article
                  data-piece={pieces[pieceId]}
                  style={
                    {
                      "--dx": dx,
                      "--dy": "90px",
                      "--rot": idx === 0 ? "-3deg" : "3deg",
                    } as React.CSSProperties
                  }
                  className="drag-piece group/card relative flex h-full flex-col justify-between rounded-xl border border-zinc-200/90 bg-[#FCFCFE] p-5 sm:p-6 hover:border-[#0D99FF] hover:bg-white"
                >
                  <CornerHandles
                    visible={pieces[pieceId] === "staged"}
                    color="#0D99FF"
                  />

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#0D99FF]">
                        <Briefcase className="h-3.5 w-3.5" />
                        {exp.domain}
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-500">
                        <Calendar className="h-3 w-3" />
                        {exp.duration}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                      {exp.role}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      <span className="font-medium text-zinc-800">
                        {exp.company}
                      </span>
                      <span className="text-zinc-300">·</span>
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                        <MapPin className="h-3 w-3" />
                        {exp.location}
                      </span>
                    </div>

                    {exp.projectTitle && (
                      <p className="mt-3 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs font-medium text-blue-900">
                        Internship Build: {exp.projectTitle}
                      </p>
                    )}

                    {exp.badge && (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs font-medium text-emerald-800">
                        <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                        {exp.badge}
                      </p>
                    )}

                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-600">
                      {exp.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D99FF]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-3.5">
                    {exp.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700"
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
