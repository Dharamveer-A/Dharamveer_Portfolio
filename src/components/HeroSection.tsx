"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  MapPin,
} from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { SectionWrapper } from "./CanvasFrame";
import { InteractiveGlass } from "./InteractiveGlass";
import { TypedText, useSwarm } from "./SwarmContext";
import { GitHubIcon, LinkedInIcon } from "./SocialIcons";

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const {
    cursorsEnabled,
    instantMode,
    heroSelectionFlash,
    heroPenDrawn,
    leetcodeSolvedDisplay,
  } = useSwarm();

  const { profile, leetcode, projects, experiences } = dharamveerData;
  const displayedSolved =
    !cursorsEnabled || instantMode ? leetcode.totalSolved : leetcodeSolvedDisplay;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const summaryMetrics = [
    {
      label: "LeetCode Problems Solved",
      value: displayedSolved,
      href: "#skills",
    },
    {
      label: "Shipped Engineering Projects",
      value: projects.length,
      href: "#projects",
    },
    {
      label: "Industry Internships",
      value: experiences.length,
      href: "#experience",
    },
  ];

  return (
    <SectionWrapper
      id="hero"
      className="flex min-h-[min(74vh,640px)] items-center py-8 sm:py-12"
    >
      <div className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Editorial Column */}
        <div className="min-w-0 lg:col-span-7">
          <div data-drag-slot="heroBadge">
            <p
              data-drag-el="heroBadge"
              data-built="false"
              className="mb-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-red-400"
            >
              AI/ML &amp; Software Engineering Portfolio
            </p>
          </div>

          <div data-drag-slot="heroTitle" className="relative">
            <div data-drag-el="heroTitle" data-built="false">
              <h1 className="min-h-[1.1em] font-display text-4xl font-bold tracking-[-0.035em] text-white sm:text-6xl">
                <TypedText id="hero-name" text={profile.name} growOnType />
              </h1>

              <svg
                data-drag-slot="hero-pen"
                className="mt-2 h-3 w-44 sm:w-52 overflow-visible"
                viewBox="0 0 210 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8.5C58 2 142 2 206 7"
                  stroke="#EF4444"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  className="swarm-pen-path"
                  data-drawn={heroPenDrawn || !cursorsEnabled ? "true" : "false"}
                />
              </svg>
            </div>
          </div>

          <div data-drag-slot="heroSummary">
            <div data-drag-el="heroSummary" data-built="false">
              <p className="mt-3.5 min-h-[1.8em] text-lg font-medium text-zinc-100 sm:text-xl">
                <TypedText
                  id="hero-role"
                  text="Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder"
                  highlight={heroSelectionFlash}
                />
              </p>

              <p className="mt-2.5 min-h-[3.8em] max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400">
                <TypedText id="hero-bio" text={profile.summary} />
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-red-400" />
                  {profile.location}
                </span>
                <span className="hidden sm:inline text-zinc-600">·</span>
                <span>{profile.college}</span>
              </div>
            </div>
          </div>

          <div data-drag-slot="heroCta" className="mt-7">
            <div data-drag-el="heroCta" data-built="false" className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="group/btn ios-pill inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-700 px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_34px_rgba(220,38,38,0.32)] transition-all hover:-translate-y-0.5 hover:from-red-500 hover:to-rose-600 active:scale-[0.97]"
                >
                  <span>View Projects</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="ios-pill inline-flex items-center gap-2 border border-white/[0.14] bg-white/[0.06] px-5 py-3 text-sm font-medium text-zinc-100 backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-white/[0.11] active:scale-[0.97] max-w-full"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 shrink-0 text-red-400" />
                      <span className="text-red-300">Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0 text-zinc-400" />
                      <span className="truncate">{profile.email}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-chip inline-flex items-center gap-1.5 border border-white/[0.1] bg-white/[0.045] px-3.5 py-2 text-xs font-medium text-zinc-300 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-white/[0.1] hover:text-white active:scale-[0.96]"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-chip inline-flex items-center gap-1.5 border border-white/[0.1] bg-white/[0.045] px-3.5 py-2 text-xs font-medium text-zinc-300 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-white/[0.1] hover:text-white active:scale-[0.96]"
                >
                  <LinkedInIcon className="h-3.5 w-3.5" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-chip inline-flex items-center gap-1.5 border border-white/[0.1] bg-white/[0.045] px-3.5 py-2 text-xs font-medium text-zinc-300 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-white/[0.1] hover:text-white active:scale-[0.96]"
                >
                  <span>LeetCode</span>
                  <ExternalLink className="h-3 w-3 text-red-400" />
                </a>
                <a
                  href={profile.links.devfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-chip inline-flex items-center gap-1.5 border border-white/[0.1] bg-white/[0.045] px-3.5 py-2 text-xs font-medium text-zinc-300 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-white/[0.1] hover:text-white active:scale-[0.96]"
                >
                  <span>Devfolio</span>
                  <ExternalLink className="h-3 w-3 text-red-400" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Signature Interactive iOS Squircle Frosted Glass Panel */}
        <div data-drag-slot="heroPhoto" className="min-w-0 lg:col-span-5">
          <div data-drag-el="heroPhoto" data-built="false">
            <InteractiveGlass className="hero-glass-shell ios-shell p-5 sm:p-6 transition-transform duration-300 hover:-translate-y-1">
              {/* Nested Identity Row */}
              <div className="ios-inner group/photo relative flex items-center gap-4 border border-white/[0.1] bg-white/[0.045] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors hover:border-white/20">
                <div className="ios-icon relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden border border-white/15 bg-zinc-900 shadow-lg">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dharamveer.jpg`}
                    alt="Dharamveer A portrait"
                    fill
                    sizes="(max-width: 640px) 80px, 96px"
                    style={{
                      objectPosition: "60% 54%",
                      transform: "scale(1.35)",
                      transformOrigin: "60% 52%",
                    }}
                    className="object-cover transition-transform duration-500 group-hover/photo:scale-[1.42]"
                    priority
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold text-white truncate">
                    {profile.name}
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm text-zinc-300">
                    Third-Year B.E. CSE
                  </p>
                  <p className="mt-1 text-xs text-red-400">
                    KPRIET · Coimbatore
                  </p>
                </div>
              </div>

              {/* Interactive Nested Metric Rows */}
              <div className="relative mt-3.5 space-y-2">
                {summaryMetrics.map((metric) => (
                  <a
                    key={metric.label}
                    href={metric.href}
                    className="group/row ios-inner flex items-center justify-between border border-white/[0.08] bg-white/[0.045] px-4 py-3 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-red-500/40 hover:bg-white/[0.09] active:scale-[0.985]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="h-5 w-[3px] rounded-full bg-gradient-to-b from-red-500 to-zinc-400 transition-all duration-200 group-hover/row:h-6 group-hover/row:from-red-400" />
                      <span className="text-xs sm:text-sm text-zinc-300 transition-colors group-hover/row:text-white">
                        {metric.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold tabular-nums text-white">
                        {metric.value}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 opacity-0 -translate-x-1 transition-all duration-200 group-hover/row:opacity-100 group-hover/row:translate-x-0 group-hover/row:text-red-400" />
                    </div>
                  </a>
                ))}
              </div>

              {/* Compact Focus Tags Row */}
              <div className="mt-3.5 flex flex-wrap gap-2 border-t border-white/[0.08] pt-3.5">
                {["Computer Vision", "NLP & LLMs", "Odoo ERP", "FastAPI"].map(
                  (tag) => (
                    <a
                      key={tag}
                      href="#skills"
                      className="ios-chip border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-red-500/12 hover:text-white active:scale-[0.95]"
                    >
                      {tag}
                    </a>
                  )
                )}
              </div>
            </InteractiveGlass>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
