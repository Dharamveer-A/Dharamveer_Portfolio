"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, Copy, ExternalLink, MapPin } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { SectionWrapper } from "./CanvasFrame";
import { TypedText, useSwarm } from "./SwarmContext";
import { GitHubIcon, LinkedInIcon } from "./SocialIcons";

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const { cursorsEnabled, instantMode, heroSelectionFlash, heroPenDrawn, leetcodeSolvedDisplay } =
    useSwarm();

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

  return (
    <SectionWrapper
      id="hero"
      className="flex min-h-[calc(100vh-5rem)] items-center py-10 sm:py-16"
    >
      <div className="grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Column */}
        <div className="min-w-0 lg:col-span-7">
          <div data-drag-slot="heroBadge">
            <p
              data-drag-el="heroBadge"
              data-built="false"
              className="mb-4 font-display text-xs font-semibold uppercase tracking-[0.18em] text-red-400"
            >
              AI/ML &amp; Software Engineering Portfolio
            </p>
          </div>

          <div data-drag-slot="heroTitle" className="relative">
            <div data-drag-el="heroTitle" data-built="false">
              <h1 className="min-h-[1.12em] font-display text-4xl font-bold tracking-[-0.035em] text-white sm:text-6xl">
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
              <p className="mt-4 min-h-[2.2em] text-lg font-medium text-zinc-100 sm:text-xl">
                <TypedText
                  id="hero-role"
                  text="Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder"
                  highlight={heroSelectionFlash}
                />
              </p>

              <p className="mt-3 min-h-[4.2em] max-w-xl text-sm sm:text-base leading-relaxed text-zinc-400">
                <TypedText id="hero-bio" text={profile.summary} />
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-red-400" />
                  {profile.location}
                </span>
                <span className="hidden sm:inline text-zinc-600">·</span>
                <span>{profile.college}</span>
              </div>
            </div>
          </div>

          <div data-drag-slot="heroCta" className="mt-8">
            <div data-drag-el="heroCta" data-built="false" className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-700 px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_34px_rgba(220,38,38,0.32)] transition-all hover:-translate-y-0.5 hover:from-red-500 hover:to-rose-600"
                >
                  <span>View Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-5 py-3 text-sm font-medium text-zinc-100 backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-red-500/45 hover:bg-white/[0.11] max-w-full"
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
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-red-500/45 hover:bg-white/[0.09] hover:text-white"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-red-500/45 hover:bg-white/[0.09] hover:text-white"
                >
                  <LinkedInIcon className="h-3.5 w-3.5" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-red-500/45 hover:bg-white/[0.09] hover:text-white"
                >
                  <span>LeetCode</span>
                  <ExternalLink className="h-3 w-3 text-red-400" />
                </a>
                <a
                  href={profile.links.devfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-red-500/45 hover:bg-white/[0.09] hover:text-white"
                >
                  <span>Devfolio</span>
                  <ExternalLink className="h-3 w-3 text-red-400" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Signature Frosted Glass Summary Panel */}
        <div data-drag-slot="heroPhoto" className="min-w-0 lg:col-span-5">
          <aside
            data-drag-el="heroPhoto"
            data-built="false"
            className="hero-glass-shell rounded-[32px] p-5 sm:p-6"
          >
            {/* Nested Identity Row */}
            <div className="relative flex items-center gap-4 rounded-[22px] border border-white/[0.1] bg-white/[0.04] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-zinc-900 shadow-lg">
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
                  className="object-cover"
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

            {/* Nested Frosted Metric Rows */}
            <div className="relative mt-4 space-y-2.5">
              <div className="flex items-center justify-between rounded-[18px] border border-white/[0.08] bg-white/[0.045] px-4 py-3.5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-[3px] rounded-full bg-gradient-to-b from-red-500 to-zinc-400" />
                  <span className="text-xs sm:text-sm text-zinc-300">
                    LeetCode Problems Solved
                  </span>
                </div>
                <span className="font-display text-lg font-bold tabular-nums text-white">
                  {displayedSolved}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-[18px] border border-white/[0.08] bg-white/[0.045] px-4 py-3.5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-[3px] rounded-full bg-gradient-to-b from-red-500 to-zinc-400" />
                  <span className="text-xs sm:text-sm text-zinc-300">
                    Shipped Engineering Projects
                  </span>
                </div>
                <span className="font-display text-lg font-bold text-white">
                  {projects.length}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-[18px] border border-white/[0.08] bg-white/[0.045] px-4 py-3.5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-[3px] rounded-full bg-gradient-to-b from-red-500 to-zinc-400" />
                  <span className="text-xs sm:text-sm text-zinc-300">
                    Industry Internships
                  </span>
                </div>
                <span className="font-display text-lg font-bold text-white">
                  {experiences.length}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </SectionWrapper>
  );
}
