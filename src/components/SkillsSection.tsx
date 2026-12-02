"use client";

import React from "react";
import {
  Code2,
  ExternalLink,
  Flame,
  GraduationCap,
  Languages,
} from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { CanvasFrame } from "./CanvasFrame";
import { useSwarm } from "./SwarmContext";
import { GitHubIcon } from "./SocialIcons";

export function SkillsSection() {
  const { leetcode, skillGroups, profile } = dharamveerData;
  const { pieces } = useSwarm();

  return (
    <CanvasFrame
      id="skills"
      framePiece="skillHeader"
      label="Frame 04 / DSA, Stack & Education"
      dimensions="455 LeetCode · B.E. CSE"
    >
      <div className="space-y-6 p-4 sm:space-y-8 sm:p-8 lg:p-10">
        {/* Top Row: LeetCode (Left Corner) + Tech Stack (Right Corner) */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div data-cursor-target="skill-lc" className="min-w-0 lg:col-span-5">
            <div
              data-piece={pieces.skillLc}
              style={
                {
                  "--dx": "-500px",
                  "--dy": "190px",
                  "--rot": "-7deg",
                } as React.CSSProperties
              }
              className="drag-piece flex h-full flex-col justify-between rounded-xl border border-white/[0.08] bg-[#131822] p-4 sm:p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                  <div className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-amber-400" />
                    <h2 className="text-base font-semibold text-white">
                      LeetCode DSA Progress
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    @{leetcode.username}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-3xl font-bold tracking-tight text-white">
                      {leetcode.totalSolved}
                    </span>
                    <span className="ml-1.5 text-sm text-slate-400">
                      problems solved
                    </span>
                  </div>
                  <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono text-xs font-medium text-amber-300">
                    Rank {leetcode.ranking}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  {leetcode.breakdown.map((tier) => (
                    <div
                      key={tier.label}
                      style={{
                        width: `${(tier.count / leetcode.totalSolved) * 100}%`,
                        backgroundColor: tier.color,
                      }}
                      title={`${tier.label}: ${tier.count}`}
                    />
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-xs">
                  {leetcode.breakdown.map((tier) => (
                    <div
                      key={tier.label}
                      className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2 py-1.5"
                    >
                      <div
                        className="font-semibold"
                        style={{ color: tier.color }}
                      >
                        {tier.count}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {tier.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Badges */}
                <div className="mt-4">
                  <p className="mb-2 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    <Flame className="h-3 w-3 text-orange-400" />
                    Verified Badges
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {leetcode.badges.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-200"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.07] pt-3.5">
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-300"
                >
                  <span>LeetCode Profile</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={profile.links.leetcodeRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-white/30 hover:text-white"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>C++ Solutions</span>
                </a>
              </div>
            </div>
          </div>

          <div data-cursor-target="skill-stack" className="min-w-0 lg:col-span-7">
            <div
              data-piece={pieces.skillStack}
              style={
                {
                  "--dx": "500px",
                  "--dy": "190px",
                  "--rot": "7deg",
                } as React.CSSProperties
              }
              className="drag-piece grid h-full gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {skillGroups.map((group) => (
                <div
                  key={group.id}
                  className="rounded-xl border border-white/[0.08] bg-[#131822] p-4"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-2">
                    <h3 className="text-sm font-semibold text-white">
                      {group.title}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-500">
                      --{group.tokenPrefix}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/35 hover:bg-white/[0.06]"
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom-Left Corner Drag: Education & Languages Bar */}
        <div data-cursor-target="skill-edu">
          <div
            data-piece={pieces.skillEdu}
            style={
              {
                "--dx": "-440px",
                "--dy": "230px",
                "--rot": "6deg",
              } as React.CSSProperties
            }
            className="drag-piece flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#131822] p-4 sm:flex-row sm:items-center sm:p-6"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <GraduationCap className="h-4 w-4 text-sky-400" />
                <span>Education</span>
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-slate-100">
                {profile.degree}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                {profile.college}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Languages className="h-3.5 w-3.5 text-sky-400" />
                <span>Languages Spoken</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {profile.languages.map((lang) => (
                  <span
                    key={lang}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 font-mono text-xs text-slate-200"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </CanvasFrame>
  );
}
