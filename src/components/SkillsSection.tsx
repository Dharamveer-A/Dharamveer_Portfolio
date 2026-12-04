"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Code2,
  ExternalLink,
  GraduationCap,
  Languages,
} from "lucide-react";

const CORE_COURSEWORK = [
  { title: "Data Structures & Algorithms", note: "C++ · Graphs, Trees, DP" },
  { title: "Object-Oriented Design", note: "Modular Architecture & ORM" },
  { title: "Database Systems & SQL", note: "PostgreSQL · SQLite Schemas" },
  { title: "Machine Learning & Vision", note: "OpenCV · MediaPipe · NLP" },
];
import { dharamveerData } from "@/data/portfolio";
import { SectionHeading, SectionWrapper } from "./CanvasFrame";
import { InteractiveGlass } from "./InteractiveGlass";
import { TypedText, useSwarm } from "./SwarmContext";
import { GitHubIcon } from "./SocialIcons";

const SKILL_CONTEXT: Record<string, { detail: string; href: string; target: string }> = {
  "C++": {
    detail: "Used across 455+ LeetCode DSA solutions and algorithmic problem solving.",
    href: "https://github.com/Dharamveer-A/Leetcode",
    target: "LeetCode Repo",
  },
  Python: {
    detail: "Core language powering SmartAttendance, SkillGapAI, Uniora, and Odoo ORM modules.",
    href: "#projects",
    target: "View Projects",
  },
  TypeScript: {
    detail: "Built TeleCloud full-stack Express API and React/Vite explorer.",
    href: "#projects",
    target: "View TeleCloud",
  },
  "OpenCV & MediaPipe": {
    detail: "Real-time facial alignment and +15% faster inference in AI Powered SmartAttendance.",
    href: "#projects",
    target: "View SmartAttendance",
  },
  "Scikit-learn & spaCy": {
    detail: "Resume vs Job Description NLP keyword extraction and similarity analytics in SkillGapAI.",
    href: "#projects",
    target: "View SkillGapAI",
  },
  "FastAPI & Express": {
    detail: "Structured FastAPI GenAI services (Uniora) and Express + SQLite drive backend (TeleCloud).",
    href: "#projects",
    target: "View Projects",
  },
  "Odoo ERP & XML": {
    detail: "Customized ORM models, relational schemas, and UI wizards at Otibro Techni Pvt Ltd.",
    href: "#experience",
    target: "View Experience",
  },
  "React & Next.js": {
    detail: "Component-driven TypeScript frontends with responsive frosted glass interfaces.",
    href: "#projects",
    target: "View Projects",
  },
};

export function SkillsSection() {
  const prefersReducedMotion = useReducedMotion();
  const { leetcode, skillGroups, profile } = dharamveerData;
  const { cursorsEnabled, instantMode, leetcodeSolvedDisplay } = useSwarm();

  const [hoveredTier, setHoveredTier] = useState<string | null>(null);
  const [pinnedTier, setPinnedTier] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string>("OpenCV & MediaPipe");

  const displayedSolved =
    !cursorsEnabled || instantMode ? leetcode.totalSolved : leetcodeSolvedDisplay;

  const activeTier = hoveredTier ?? pinnedTier;
  const activeTierObj = leetcode.breakdown.find((t) => t.label === activeTier);
  const activeContext = SKILL_CONTEXT[selectedSkill] ?? {
    detail: `Applied across coursework, internships, and production portfolio engineering builds.`,
    href: "#projects",
    target: "Explore Projects",
  };

  return (
    <SectionWrapper id="skills" band>
      <SectionHeading
        dragId="skillHeader"
        title="Skills, DSA & Education"
        subtitle="Core programming languages, machine learning frameworks, problem-solving stats, and university background."
      />

      <div className="space-y-5">
        {/* Top Row: Interactive LeetCode + Education */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div data-drag-slot="skillLc" className="min-w-0 lg:col-span-7">
            <div data-drag-el="skillLc" data-built="false" className="h-full">
              <InteractiveGlass className="glass-panel ios-card flex h-full flex-col justify-between p-5 sm:p-6">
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
                    <span className="ios-chip border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300">
                      {activeTierObj
                        ? `${activeTierObj.label}: ${(
                            (activeTierObj.count / leetcode.totalSolved) *
                            100
                          ).toFixed(1)}%`
                        : `Rank ${leetcode.ranking}`}
                    </span>
                  </div>

                  {/* Interactive Progress Bar */}
                  <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-white/10">
                    {leetcode.breakdown.map((tier) => {
                      const dimmed = activeTier && activeTier !== tier.label;
                      return (
                        <div
                          key={tier.label}
                          onMouseEnter={() => setHoveredTier(tier.label)}
                          onMouseLeave={() => setHoveredTier(null)}
                          onClick={() =>
                            setPinnedTier((prev) =>
                              prev === tier.label ? null : tier.label
                            )
                          }
                          style={{
                            width: `${(tier.count / leetcode.totalSolved) * 100}%`,
                            backgroundColor: tier.color,
                            opacity: dimmed ? 0.35 : 1,
                          }}
                          className="cursor-pointer transition-opacity duration-200"
                          title={`${tier.label}: ${tier.count}`}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-3.5 grid grid-cols-3 gap-2.5 text-center text-xs">
                    {leetcode.breakdown.map((tier) => {
                      const selected = activeTier === tier.label;
                      return (
                        <button
                          key={tier.label}
                          type="button"
                          onMouseEnter={() => setHoveredTier(tier.label)}
                          onMouseLeave={() => setHoveredTier(null)}
                          onClick={() =>
                            setPinnedTier((prev) =>
                              prev === tier.label ? null : tier.label
                            )
                          }
                          className={`ios-inner border px-2 py-2.5 transition-all active:scale-[0.97] ${
                            selected
                              ? "border-red-500/50 bg-white/[0.09]"
                              : "border-white/[0.08] bg-white/[0.035] hover:border-white/20 hover:bg-white/[0.06]"
                          }`}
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
                        </button>
                      );
                    })}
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
                          className="ios-chip border border-white/[0.09] bg-white/[0.045] px-3 py-1 text-xs font-medium text-zinc-200"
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
                    className="ios-pill inline-flex items-center gap-1.5 bg-gradient-to-r from-red-600 to-rose-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:from-red-500 hover:to-rose-600 active:scale-[0.97]"
                  >
                    <span>LeetCode Profile</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={profile.links.leetcodeRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ios-pill inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-zinc-200 transition-all hover:-translate-y-0.5 hover:border-red-500/45 hover:text-white active:scale-[0.97]"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>C++ Solutions</span>
                  </a>
                </div>
              </InteractiveGlass>
            </div>
          </div>

          <div data-drag-slot="skillEdu" className="min-w-0 lg:col-span-5">
            <div data-drag-el="skillEdu" data-built="false" className="h-full">
              <InteractiveGlass className="glass-panel ios-card flex h-full flex-col justify-between gap-4 p-5 sm:p-6">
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
                  <div className="pt-1 flex flex-wrap gap-2 text-xs text-zinc-300">
                    <span className="ios-chip border border-white/[0.1] bg-white/[0.045] px-3 py-1">
                      Roll ID: {profile.rollId}
                    </span>
                    <span className="ios-chip border border-red-500/30 bg-red-500/10 px-3 py-1 text-red-300">
                      Third Year
                    </span>
                  </div>
                </div>

                <div>
                  <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <BookOpen className="h-3.5 w-3.5 text-red-400" />
                    <span>Core CSE Focus</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {CORE_COURSEWORK.map((course) => (
                      <div
                        key={course.title}
                        className="ios-inner border border-white/[0.08] bg-white/[0.03] px-3 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-white/[0.06] hover:shadow-[0_8px_20px_rgba(220,38,38,0.12)]"
                      >
                        <div className="text-xs font-semibold text-zinc-100">
                          {course.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-zinc-400">
                          {course.note}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/[0.08] pt-3.5">
                  <div className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Languages className="h-3.5 w-3.5 text-red-400" />
                    <span>Languages Spoken</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.languages.map((lang) => (
                      <span
                        key={lang}
                        className="ios-chip border border-white/[0.1] bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-zinc-200"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
              </InteractiveGlass>
            </div>
          </div>
        </div>

        {/* Interactive Skill Panels (click any chip for proof/project shortcut) */}
        <div className="grid gap-5 md:grid-cols-3">
          {skillGroups.map((group, idx) => {
            const dragId = `skillStack${idx}`;

            return (
              <div key={group.id} data-drag-slot={dragId} className="min-w-0">
                <div data-drag-el={dragId} data-built="false" className="h-full">
                  <InteractiveGlass className="glass-panel ios-card h-full p-5 sm:p-6">
                    <div className="mb-4 flex items-center gap-2.5 border-b border-white/[0.08] pb-3">
                      <span className="h-4 w-[3px] rounded-full bg-gradient-to-b from-red-500 to-zinc-400" />
                      <h3 className="font-display text-base font-semibold text-white">
                        {group.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {group.items.map((item) => {
                        const isSelected = selectedSkill === item.name;
                        return (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() => setSelectedSkill(item.name)}
                            className={`ios-chip border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 active:scale-[0.95] ${
                              isSelected
                                ? "border-red-500/50 bg-red-500/18 text-white shadow-[0_6px_18px_rgba(220,38,38,0.22)]"
                                : "border-white/[0.1] bg-white/[0.045] text-zinc-200 hover:-translate-y-0.5 hover:translate-x-0.5 hover:border-red-500/45 hover:bg-red-500/10 hover:text-white hover:shadow-[0_6px_16px_rgba(220,38,38,0.14)]"
                            }`}
                          >
                            {item.name}
                          </button>
                        );
                      })}
                    </div>
                  </InteractiveGlass>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Selected Skill Context Strip */}
        <div className="ios-bar flex flex-wrap items-center justify-between gap-3 border border-white/[0.09] bg-white/[0.04] px-5 py-3.5 backdrop-blur-xl transition-colors hover:border-white/[0.16]">
          <AnimatePresence mode="wait">
            <motion.p
              key={selectedSkill}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="text-xs sm:text-sm text-zinc-300"
            >
              <span className="font-semibold text-red-400">{selectedSkill}:</span>{" "}
              {activeContext.detail}
            </motion.p>
          </AnimatePresence>
          <a
            href={activeContext.href}
            target={activeContext.href.startsWith("http") ? "_blank" : undefined}
            rel={
              activeContext.href.startsWith("http")
                ? "noopener noreferrer"
                : undefined
            }
            className="ios-chip inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-red-500/45 hover:bg-white/[0.12]"
          >
            <span>{activeContext.target}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-red-400" />
          </a>
        </div>
      </div>
    </SectionWrapper>
  );
}
