"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  Check,
  Code2,
  Copy,
  MapPin,
  Trophy,
} from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { CanvasFrame, CornerHandles } from "./CanvasFrame";
import { useSwarm } from "./SwarmContext";
import { GitHubIcon, LinkedInIcon } from "./SocialIcons";

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const playgroundRef = useRef<HTMLDivElement | null>(null);
  const {
    pieces,
    cursorsEnabled,
    typedHeroName,
    typedHeroRole,
    nameCaretOn,
    roleCaretOn,
    heroSelectionFlash,
    heroPenDrawn,
  } = useSwarm();

  const { profile, stickyNotes, leetcode } = dharamveerData;

  const displayName = cursorsEnabled ? typedHeroName : profile.name;
  const displayRole = cursorsEnabled
    ? typedHeroRole
    : "Aspiring AI/ML Engineer · Computer Vision, NLP & Systems Builder";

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
      framePiece="heroFrame"
      label="Frame 01 / Introduction"
      dimensions="1152 × auto"
    >
      <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10">
        {/* Left: Typed Identity, Pen Underline & CTAs */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            {/* Badge */}
            <div data-cursor-target="hero-badge">
              <div
                data-piece={pieces.heroBadge}
                style={
                  {
                    "--dx": "-220px",
                    "--dy": "-110px",
                    "--rot": "-5deg",
                  } as React.CSSProperties
                }
                className="drag-piece mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-xs font-medium text-emerald-800"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{profile.availability}</span>
              </div>
            </div>

            {/* Typed Headline + Drawn Pen Underline */}
            <div data-cursor-target="hero-title" className="relative">
              <p
                className={`mb-1.5 font-mono text-xs uppercase tracking-wider text-[#0D99FF] transition-opacity duration-300 ${
                  pieces.heroBadge === "landed" ? "opacity-100" : "opacity-0"
                }`}
              >
                {profile.college} · {profile.rollId}
              </p>

              <h1 className="min-h-[1.15em] text-3xl font-bold tracking-[-0.03em] text-zinc-950 sm:text-5xl">
                <span>{displayName}</span>
                {nameCaretOn && <span className="swarm-caret" />}
              </h1>

              <svg
                data-cursor-target="hero-pen"
                className="mt-1 h-3 w-52 overflow-visible"
                viewBox="0 0 210 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8.5C58 2 142 2 206 7"
                  stroke="#0D99FF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  className="swarm-pen-path"
                  data-drawn={heroPenDrawn || !cursorsEnabled ? "true" : "false"}
                />
              </svg>
            </div>

            {/* Typed Role Subtitle */}
            <p
              data-cursor-target="hero-role"
              className="mt-3 min-h-[1.6em] text-base font-medium text-zinc-900 sm:text-lg"
            >
              <span
                className={`rounded px-0.5 transition-colors duration-200 ${
                  heroSelectionFlash ? "bg-[#0D99FF]/25" : "bg-transparent"
                }`}
              >
                {displayRole}
              </span>
              {roleCaretOn && <span className="swarm-caret" />}
            </p>

            {/* Bio Summary & Quick Facts */}
            <div
              data-piece={pieces.heroSummary}
              style={
                {
                  "--dx": "0px",
                  "--dy": "16px",
                  "--rot": "0deg",
                } as React.CSSProperties
              }
              className="drag-piece"
            >
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
                {profile.summary}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                  {profile.location}
                </span>
                <span>•</span>
                <span>
                  {profile.degree} ({profile.graduation})
                </span>
                <span>•</span>
                <span className="font-semibold text-zinc-700">
                  CGPA {profile.cgpa}
                </span>
              </div>
            </div>
          </div>

          {/* CTAs & Links */}
          <div data-cursor-target="hero-cta" className="mt-8">
            <div
              data-piece={pieces.heroCta}
              style={
                {
                  "--dx": "-280px",
                  "--dy": "135px",
                  "--rot": "-4deg",
                } as React.CSSProperties
              }
              className="drag-piece flex flex-wrap items-center gap-2.5"
            >
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-xl bg-[#121417] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-[#0D99FF] hover:-translate-y-0.5"
              >
                <span>View Projects</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-800 shadow-xs transition-all hover:border-[#0D99FF] hover:text-[#0D99FF]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-700">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-zinc-500" />
                    <span>{profile.email}</span>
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
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-900 hover:text-zinc-950"
                >
                  <GitHubIcon className="h-4 w-4" />
                </a>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  title="LinkedIn"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-[#0A66C2] hover:text-[#0A66C2]"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LeetCode profile"
                  title={`LeetCode (${leetcode.totalSolved} solved)`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-mono font-medium text-zinc-700 transition-colors hover:border-amber-500 hover:text-amber-700"
                >
                  <Code2 className="h-3.5 w-3.5 text-amber-500" />
                  <span>{leetcode.totalSolved} LC</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Photo Dragged In + Spec Card + Sticky Notes */}
        <div
          ref={playgroundRef}
          data-no-ping
          className={`relative flex flex-col justify-between gap-4 rounded-2xl p-4 sm:p-5 lg:col-span-5 transition-all duration-500 ${
            pieces.heroFrame === "landed"
              ? "artboard-micro-grid border border-dashed border-zinc-300/90 bg-[#FAFAFC]"
              : "border border-transparent bg-transparent"
          }`}
        >
          {/* Portrait Photo Card Dragged into Place by Maya */}
          <div data-cursor-target="hero-photo" className="relative">
            <div
              data-piece={pieces.heroPhoto}
              style={
                {
                  "--dx": "320px",
                  "--dy": "-140px",
                  "--rot": "8deg",
                } as React.CSSProperties
              }
              className="drag-piece group/card relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-2.5 shadow-sm hover:border-[#0D99FF]"
            >
              <CornerHandles
                visible={pieces.heroPhoto === "staged"}
                color="#E8467C"
              />
              <div className="mb-2 flex items-center justify-between px-1 font-mono text-[11px] text-zinc-500">
                <span>Dharamveer_A.png</span>
                <span className="inline-flex items-center gap-1 text-amber-600">
                  <Trophy className="h-3 w-3" />
                  1st · Coding Twins
                </span>
              </div>
              <div className="relative flex items-center gap-4 rounded-lg bg-[#F5F7FA] p-3">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs sm:h-28 sm:w-28">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dharamveer.png`}
                    alt="Dharamveer A portrait"
                    fill
                    sizes="112px"
                    className="object-cover object-top"
                    priority
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-950">
                    {profile.name}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-600">
                    B.E. Computer Science · KPRIET
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 border border-zinc-200">
                      AI / ML
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 border border-zinc-200">
                      455 LeetCode
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Draggable dharamveer.json Spec Card */}
          <div data-cursor-target="hero-spec" className="relative">
            <motion.div
              drag={pieces.heroSpec === "landed"}
              dragConstraints={playgroundRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.02, zIndex: 30 }}
              data-piece={pieces.heroSpec}
              style={
                {
                  "--dx": "290px",
                  "--dy": "140px",
                  "--rot": "-4deg",
                } as React.CSSProperties
              }
              className="drag-piece group/card relative cursor-grab active:cursor-grabbing rounded-xl border border-zinc-200 bg-white p-3.5 shadow-sm hover:border-[#0D99FF]"
            >
              <CornerHandles
                visible={pieces.heroSpec === "staged"}
                color="#F59E0B"
              />
              <div className="mb-2 flex items-center justify-between border-b border-zinc-100 pb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="ml-1 font-mono text-[11px] text-zinc-500">
                    dharamveer.json
                  </span>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">
                  drag me
                </span>
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-zinc-700">
                <code>
                  {`{\n  "internships": ["Otibro", "Infosys"],\n  "cgpa": "${profile.cgpa}",\n  "languages": ["English", "Hindi", "Tamil"]\n}`}
                </code>
              </pre>
            </motion.div>
          </div>

          {/* 2 Draggable Sticky Notes */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {stickyNotes.map((note, idx) => {
              const pieceId = idx === 0 ? "heroNote1" : "heroNote2";
              const targetAttr = idx === 0 ? "hero-note-1" : "hero-note-2";
              const dx = idx === 0 ? "-190px" : "210px";

              return (
                <div key={note.id} data-cursor-target={targetAttr}>
                  <motion.div
                    drag={pieces[pieceId] === "landed"}
                    dragConstraints={playgroundRef}
                    dragElastic={0.14}
                    whileHover={{ scale: 1.03 }}
                    whileDrag={{ scale: 1.06, zIndex: 30 }}
                    data-piece={pieces[pieceId]}
                    style={
                      {
                        backgroundColor: note.bg,
                        borderColor: note.border,
                        "--dx": dx,
                        "--dy": "190px",
                        "--rot": idx === 0 ? "-6deg" : "6deg",
                      } as React.CSSProperties
                    }
                    className="drag-piece cursor-grab active:cursor-grabbing rounded-lg border-b-2 p-3 text-xs text-zinc-900 shadow-sm"
                  >
                    <p className="font-medium leading-snug">{note.text}</p>
                    <p className="mt-1.5 font-mono text-[10px] text-zinc-700/80">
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
