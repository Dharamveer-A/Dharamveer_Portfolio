"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDownRight, Check, Code2, Copy, MapPin } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { CanvasFrame, CornerHandles } from "./CanvasFrame";
import { TypedText, useSwarm } from "./SwarmContext";
import { GitHubIcon, LinkedInIcon } from "./SocialIcons";

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const [canDragCards, setCanDragCards] = useState(false);
  const playgroundRef = useRef<HTMLDivElement | null>(null);
  const {
    revealedFrames,
    cursorsEnabled,
    heroSelectionFlash,
    heroPenDrawn,
  } = useSwarm();

  const { profile, stickyNotes, leetcode } = dharamveerData;

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanDragCards(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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
    <CanvasFrame
      id="hero"
      label="Frame 01 / Introduction"
      dimensions="1152 × auto"
    >
      <div className="grid gap-6 p-4 sm:gap-8 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
        {/* Left Column */}
        <div className="flex flex-col justify-between min-w-0 lg:col-span-7">
          <div>
            {/* Availability Badge */}
            <div data-drag-slot="heroBadge">
              <div
                data-drag-el="heroBadge"
                data-built="false"
                className="mb-4 sm:mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-red-500/35 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300 shadow-[0_0_20px_rgba(220,38,38,0.12)] backdrop-blur-md"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-red-500 animate-pulse" />
                <span className="leading-snug">{profile.availability}</span>
              </div>
            </div>

            {/* Typed Headline + Pen Underline */}
            <div data-drag-slot="heroTitle" className="relative">
              <div data-drag-el="heroTitle" data-built="false">
                <p className="mb-1.5 min-h-[1.3em] font-mono text-[11px] sm:text-xs uppercase tracking-wider text-red-400">
                  <TypedText
                    id="hero-college"
                    text={`${profile.college} · ${profile.rollId}`}
                  />
                </p>

                <h1 className="min-h-[1.18em] text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                  <TypedText id="hero-name" text={profile.name} growOnType />
                </h1>

                <svg
                  data-drag-slot="hero-pen"
                  className="mt-1.5 h-3 w-44 sm:w-52 overflow-visible"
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
                    data-drawn={
                      heroPenDrawn || !cursorsEnabled ? "true" : "false"
                    }
                  />
                </svg>
              </div>
            </div>

            {/* Typed Role & Typed Summary */}
            <div data-drag-slot="heroSummary">
              <div data-drag-el="heroSummary" data-built="false">
                <p className="mt-3 min-h-[3.2em] sm:min-h-[2.2em] text-base font-medium text-zinc-100 sm:text-lg">
                  <TypedText
                    id="hero-role"
                    text="Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder"
                    highlight={heroSelectionFlash}
                  />
                </p>

                <p className="mt-2 min-h-[4.5em] max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                  <TypedText id="hero-bio" text={profile.summary} />
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-red-400" />
                    {profile.location}
                  </span>
                  <span className="hidden sm:inline text-zinc-600">•</span>
                  <span>{profile.degree}</span>
                </div>
              </div>
            </div>
          </div>

          {/* CTAs & Links */}
          <div data-drag-slot="heroCta" className="mt-7 sm:mt-8">
            <div
              data-drag-el="heroCta"
              data-built="false"
              className="flex flex-wrap items-center gap-2.5"
            >
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-xl border border-red-400/35 bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(220,38,38,0.35)] transition-all hover:bg-red-500 hover:-translate-y-0.5"
              >
                <span>View Projects</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-800/65 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-zinc-200 backdrop-blur-md transition-all hover:border-red-500/45 hover:bg-zinc-800/90 hover:text-white max-w-full"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-red-400" />
                    <span className="text-red-300">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0 text-zinc-400" />
                    <span className="truncate">{profile.email}</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  title="GitHub (Dharamveer-A)"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-zinc-800/65 text-zinc-300 backdrop-blur-md transition-all hover:border-red-500/45 hover:bg-zinc-800 hover:text-white"
                >
                  <GitHubIcon className="h-4 w-4" />
                </a>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  title="LinkedIn"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-zinc-800/65 text-zinc-300 backdrop-blur-md transition-all hover:border-red-500/45 hover:bg-red-500/10 hover:text-red-300"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LeetCode profile"
                  title={`LeetCode (${leetcode.totalSolved} solved)`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 text-xs font-mono font-medium text-red-300 backdrop-blur-md transition-all hover:border-red-500/60 hover:bg-red-500/20"
                >
                  <Code2 className="h-3.5 w-3.5 text-red-400" />
                  <span>{leetcode.totalSolved} LC</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div
          ref={playgroundRef}
          data-no-ping
          className={`relative flex flex-col justify-between gap-4 rounded-2xl p-3 sm:p-5 min-w-0 lg:col-span-5 transition-all duration-500 ${
            revealedFrames.hero
              ? "artboard-dark-micro-grid border border-dashed border-white/[0.1] bg-zinc-950/55 backdrop-blur-xl"
              : "border border-transparent bg-transparent"
          }`}
        >
          {/* Portrait Card */}
          <div data-drag-slot="heroPhoto" className="relative">
            <div
              data-drag-el="heroPhoto"
              data-built="false"
              className="group/card relative overflow-hidden rounded-xl border border-white/[0.09] bg-zinc-900/70 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_16px_36px_rgba(0,0,0,0.55)] backdrop-blur-xl hover:border-red-500/50"
            >
              <CornerHandles color="#EF4444" />
              <div className="mb-2 flex items-center justify-between px-1 font-mono text-[11px] text-zinc-400">
                <span>Dharamveer.jpg</span>
                <span className="text-red-400">KPRIET · CSE</span>
              </div>
              <div className="relative flex items-center gap-3 sm:gap-4 rounded-lg border border-white/[0.07] bg-zinc-950/75 p-2.5 sm:p-3">
                <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-zinc-900 shadow-md ring-1 ring-white/10">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dharamveer.jpg`}
                    alt="Dharamveer A portrait"
                    fill
                    sizes="(max-width: 640px) 96px, 112px"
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
                  <p className="text-sm font-semibold text-white truncate">
                    {profile.name}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Third-Year B.E. CSE
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-[10px] text-red-300">
                      AI / ML
                    </span>
                    <span className="rounded-md border border-zinc-600/50 bg-zinc-800/70 px-2 py-0.5 font-mono text-[10px] text-zinc-200">
                      455 LeetCode
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Spec Card */}
          <div data-drag-slot="heroSpec" className="relative">
            <motion.div
              drag={canDragCards && revealedFrames.hero}
              dragConstraints={playgroundRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.02, zIndex: 30 }}
              data-drag-el="heroSpec"
              data-built="false"
              className={`group/card relative rounded-xl border border-white/[0.09] bg-zinc-900/70 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_16px_36px_rgba(0,0,0,0.55)] backdrop-blur-xl hover:border-red-500/50 ${
                canDragCards ? "cursor-grab active:cursor-grabbing" : ""
              }`}
            >
              <CornerHandles color="#A1A1AA" />
              <div className="mb-2 flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="h-2 w-2 rounded-full bg-zinc-500" />
                  <span className="h-2 w-2 rounded-full bg-zinc-700" />
                  <span className="ml-1 font-mono text-[11px] text-zinc-400">
                    dharamveer.json
                  </span>
                </div>
                {canDragCards && (
                  <span className="font-mono text-[10px] text-zinc-500">
                    drag me
                  </span>
                )}
              </div>
              <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-zinc-300">
                <code>
                  {`{\n  "college": "KPRIET · B.E. CSE",\n  "internships": ["Otibro", "Infosys"],\n  "languages": ["English", "Hindi", "Tamil"]\n}`}
                </code>
              </pre>
            </motion.div>
          </div>

          {/* Sticky Notes */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {stickyNotes.map((note, idx) => {
              const dragId = idx === 0 ? "heroNote1" : "heroNote2";

              return (
                <div key={note.id} data-drag-slot={dragId}>
                  <motion.div
                    drag={canDragCards && revealedFrames.hero}
                    dragConstraints={playgroundRef}
                    dragElastic={0.14}
                    whileHover={canDragCards ? { scale: 1.03 } : undefined}
                    whileDrag={{ scale: 1.06, zIndex: 30 }}
                    data-drag-el={dragId}
                    data-built="false"
                    style={{
                      backgroundColor: note.bg,
                      borderColor: note.border,
                    }}
                    className={`rounded-xl border p-3 text-xs text-zinc-100 shadow-lg backdrop-blur-md ${
                      canDragCards ? "cursor-grab active:cursor-grabbing" : ""
                    }`}
                  >
                    <p className="font-medium leading-snug">{note.text}</p>
                    <p className="mt-1.5 font-mono text-[10px] text-zinc-400">
                      — {note.author}
                    </p>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </CanvasFrame>
  );
}
