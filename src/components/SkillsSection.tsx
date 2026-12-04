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
import { TypedText, useSwarm } from "./SwarmContext";
import { GitHubIcon } from "./SocialIcons";

export function SkillsSection() {
  const { leetcode, skillGroups, profile } = dharamveerData;
  const { cursorsEnabled, instantMode, leetcodeSolvedDisplay } = useSwarm();

  const displayedSolved =
    !cursorsEnabled || instantMode ? leetcode.totalSolved : leetcodeSolvedDisplay;

  return (
    <CanvasFrame
      id="skills"
      label="Frame 04 / DSA, Stack & Education"
      dimensions="455 LeetCode · B.E. CSE"
    >
      <div className="space-y-6 p-4 sm:space-y-8 sm:p-8 lg:p-10">
        {/* Top Row: LeetCode Progress + Education & Languages */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div data-drag-slot="skillLc" className="min-w-0 lg:col-span-7">
            <div
              data-drag-el="skillLc"
              data-built="false"
              className="flex h-full flex-col justify-between rounded-xl border border-white/[0.09] bg-zinc-900/65 p-4 sm:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-red-400" />
                    <h2 className="min-h-[1.3em] text-base font-semibold text-white">
                      <TypedText
                        id="skill-lc-title"
                        text="LeetCode DSA Progress"
                      />
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-zinc-400">
                    @{leetcode.username}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="tabular-nums text-3xl font-bold tracking-tight text-white">
                      {displayedSolved}
                    </span>
                    <span className="ml-1.5 text-sm text-zinc-400">
                      problems solved
                    </span>
                  </div>
                  <span className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-xs font-medium text-red-300">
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
                      className="rounded-lg border border-white/[0.07] bg-zinc-950/55 px-2 py-1.5"
                    >
                      <div
                        className="font-semibold"
                        style={{ color: tier.color }}
                      >
                        {tier.count}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {tier.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Badges */}
                <div className="mt-4">
                  <p className="mb-2 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    <Flame className="h-3 w-3 text-red-400" />
                    Verified Badges
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {leetcode.badges.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-full border border-white/10 bg-zinc-800/65 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.08] pt-3.5">
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.28)] transition-colors hover:bg-red-500"
                >
                  <span>LeetCode Profile</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={profile.links.leetcodeRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-800/65 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-red-500/45 hover:text-white"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>C++ Solutions</span>
                </a>
              </div>
            </div>
          </div>

          {/* Education & Languages Card */}
          <div data-drag-slot="skillEdu" className="min-w-0 lg:col-span-5">
            <div
              data-drag-el="skillEdu"
              data-built="false"
              className="flex h-full flex-col justify-between gap-6 rounded-xl border border-white/[0.09] bg-zinc-900/65 p-4 sm:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3 text-base font-semibold text-white">
                  <GraduationCap className="h-4 w-4 text-red-400" />
                  <span>Education</span>
                </div>
                <h3 className="pt-1 min-h-[1.35em] text-base sm:text-lg font-semibold text-zinc-100">
                  <TypedText id="skill-edu-degree" text={profile.degree} />
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {profile.college}
                </p>
                <div className="pt-2 flex flex-wrap gap-2 font-mono text-xs text-zinc-300">
                  <span className="rounded-md border border-white/10 bg-zinc-950/60 px-2.5 py-1">
                    Roll ID: {profile.rollId}
                  </span>
                  <span className="rounded-md border border-red-500/25 bg-red-500/10 px-2.5 py-1 text-red-300">
                    B.E. Computer Science
                  </span>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-4">
                <div className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                  <Languages className="h-3.5 w-3.5 text-red-400" />
                  <span>Languages Spoken</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.languages.map((lang) => (
                    <span
                      key={lang}
                      className="rounded-full border border-white/10 bg-zinc-800/70 px-3 py-1 font-mono text-xs text-zinc-200"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: 3 Spacious Skill Group Cards (no truncation) */}
        <div className="grid gap-5 md:grid-cols-3">
          {skillGroups.map((group, idx) => {
            const dragId = `skillStack${idx}`;

            return (
              <div key={group.id} data-drag-slot={dragId} className="min-w-0">
                <div
                  data-drag-el={dragId}
                  data-built="false"
                  className="h-full rounded-xl border border-white/[0.09] bg-zinc-900/65 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <h3 className="text-sm font-semibold text-white">
                      {group.title}
                    </h3>
                    <span className="font-mono text-[11px] text-zinc-500">
                      --{group.tokenPrefix}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-zinc-950/55 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-red-500/40 hover:bg-zinc-800/60"
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span>{item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </CanvasFrame>
  );
}
