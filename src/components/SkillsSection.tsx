"use client";

import React from "react";
import {
  Award,
  Code2,
  ExternalLink,
  GraduationCap,
  Languages,
} from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { SectionHeading, SectionWrapper } from "./CanvasFrame";
import { TypedText, useSwarm } from "./SwarmContext";
import { GitHubIcon } from "./SocialIcons";

export function SkillsSection() {
  const { leetcode, skillGroups, profile } = dharamveerData;
  const { cursorsEnabled, instantMode, leetcodeSolvedDisplay } = useSwarm();

  const displayedSolved =
    !cursorsEnabled || instantMode ? leetcode.totalSolved : leetcodeSolvedDisplay;

  return (
    <SectionWrapper id="skills" band>
      <SectionHeading
        dragId="skillHeader"
        title="Skills, DSA & Education"
        subtitle="Core programming languages, machine learning libraries, algorithmic problem solving, and university background."
      />

      <div className="space-y-6">
        {/* Top Row: LeetCode + Education */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div data-drag-slot="skillLc" className="min-w-0 lg:col-span-7">
            <div
              data-drag-el="skillLc"
              data-built="false"
              className="glass-panel flex h-full flex-col justify-between rounded-[28px] p-6 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
                  <div className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-red-400" />
                    <h3 className="min-h-[1.3em] font-display text-lg font-semibold text-white">
                      <TypedText
                        id="skill-lc-title"
                        text="LeetCode DSA Progress"
                      />
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-zinc-400">
                    @{leetcode.username}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="font-display text-3xl font-bold tracking-tight tabular-nums text-white">
                      {displayedSolved}
                    </span>
                    <span className="ml-2 text-sm text-zinc-400">
                      problems solved
                    </span>
                  </div>
                  <span className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300">
                    Rank {leetcode.ranking}
                  </span>
                </div>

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

                <div className="mt-3.5 grid grid-cols-3 gap-2.5 text-center text-xs">
                  {leetcode.breakdown.map((tier) => (
                    <div
                      key={tier.label}
                      className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-2 py-2"
                    >
                      <div
                        className="font-display text-base font-bold"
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

                <div className="mt-5">
                  <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Award className="h-3.5 w-3.5 text-red-400" />
                    Streak Badges
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {leetcode.badges.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-full border border-white/[0.09] bg-white/[0.045] px-3 py-1 text-xs font-medium text-zinc-200"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/[0.08] pt-4">
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:from-red-500 hover:to-rose-600"
                >
                  <span>LeetCode Profile</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={profile.links.leetcodeRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-red-500/45 hover:text-white"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>C++ Solutions</span>
                </a>
              </div>
            </div>
          </div>

          <div data-drag-slot="skillEdu" className="min-w-0 lg:col-span-5">
            <div
              data-drag-el="skillEdu"
              data-built="false"
              className="glass-panel flex h-full flex-col justify-between gap-6 rounded-[28px] p-6 sm:p-7"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3.5 font-display text-lg font-semibold text-white">
                  <GraduationCap className="h-4 w-4 text-red-400" />
                  <span>Education</span>
                </div>
                <h3 className="pt-1 min-h-[1.35em] font-display text-lg sm:text-xl font-bold text-white">
                  <TypedText id="skill-edu-degree" text={profile.degree} />
                </h3>
                <p className="text-sm leading-relaxed text-zinc-300">
                  {profile.college}
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-xs text-zinc-300">
                  <span className="rounded-full border border-white/[0.1] bg-white/[0.045] px-3 py-1">
                    Roll ID: {profile.rollId}
                  </span>
                  <span className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-red-300">
                    Third Year
                  </span>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-4">
                <div className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Languages className="h-3.5 w-3.5 text-red-400" />
                  <span>Languages Spoken</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.languages.map((lang) => (
                    <span
                      key={lang}
                      className="rounded-full border border-white/[0.1] bg-white/[0.05] px-3.5 py-1 text-xs font-medium text-zinc-200"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: 3 Spacious Frosted Skill Panels */}
        <div className="grid gap-6 md:grid-cols-3">
          {skillGroups.map((group, idx) => {
            const dragId = `skillStack${idx}`;

            return (
              <div key={group.id} data-drag-slot={dragId} className="min-w-0">
                <div
                  data-drag-el={dragId}
                  data-built="false"
                  className="glass-panel h-full rounded-[26px] p-6"
                >
                  <div className="mb-4 flex items-center gap-2.5 border-b border-white/[0.08] pb-3">
                    <span className="h-4 w-[3px] rounded-full bg-gradient-to-b from-red-500 to-zinc-400" />
                    <h3 className="font-display text-base font-semibold text-white">
                      {group.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item.name}
                        className="rounded-full border border-white/[0.1] bg-white/[0.045] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-red-500/45 hover:bg-white/[0.1] hover:text-white"
                      >
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SectionWrapper>
  );
}
