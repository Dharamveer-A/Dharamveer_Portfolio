"use client";

import React, { useState } from "react";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  Send,
} from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { CanvasFrame } from "./CanvasFrame";
import { TypedText } from "./SwarmContext";
import { GitHubIcon, LinkedInIcon } from "./SocialIcons";

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [sentNotice, setSentNotice] = useState(false);

  const { profile } = dharamveerData;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleQuickMailto = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Portfolio Inquiry from ${senderName.trim() || "Visitor"}`
    );
    const body = encodeURIComponent(message.trim());
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSentNotice(true);
    window.setTimeout(() => setSentNotice(false), 3500);
  };

  return (
    <CanvasFrame
      id="contact"
      label="Frame 05 / Contact & Links"
      dimensions="Tirupur / Coimbatore, India"
    >
      <div className="grid gap-6 p-4 sm:gap-8 sm:p-8 lg:grid-cols-12 lg:p-10">
        <div data-drag-slot="contactInfo" className="lg:col-span-6">
          <div
            data-drag-el="contactInfo"
            data-built="false"
            className="flex h-full flex-col justify-between"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 font-mono text-xs font-medium text-red-300 backdrop-blur-md">
                <Mail className="h-3.5 w-3.5" />
                Get in touch
              </span>
              <h2 className="mt-4 min-h-[2.3em] text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                <TypedText
                  id="contact-heading"
                  text="Open to AI/ML, Backend & SWE Internships."
                />
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Reach out for internships, research collaborations, or technical
                projects. Always happy to connect and build something impactful.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-red-400" />
                  {profile.phone}
                </span>
                <span className="text-zinc-600">·</span>
                <span>{profile.email}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(220,38,38,0.28)] transition-colors hover:bg-red-500"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-white" />
                    <span>Copied Email!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-800/65 px-3 py-2.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition-colors hover:border-red-500/45 hover:text-white"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                GitHub
              </a>
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-800/65 px-3 py-2.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition-colors hover:border-red-500/45 hover:text-red-300"
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
                LinkedIn
              </a>
              <a
                href={profile.links.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-800/65 px-3 py-2.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition-colors hover:border-red-500/45 hover:text-red-300"
              >
                <Code2 className="h-3.5 w-3.5 text-red-400" />
                LeetCode
              </a>
              <a
                href={profile.links.devfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-800/65 px-3 py-2.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition-colors hover:border-red-500/45 hover:text-red-300"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Devfolio
              </a>
            </div>
          </div>
        </div>

        <div data-drag-slot="contactForm" className="lg:col-span-6">
          <form
            onSubmit={handleQuickMailto}
            data-drag-el="contactForm"
            data-built="false"
            data-no-ping
            className="rounded-2xl border border-white/[0.09] bg-zinc-900/65 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-zinc-400">
              <span className="whitespace-nowrap">Quick Note</span>
              <span className="truncate text-zinc-500">
                mailto: {profile.email}
              </span>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your name or company"
                className="w-full rounded-xl border border-white/10 bg-zinc-950/75 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/40"
              />
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a message about an internship, hackathon, or collaboration..."
                className="w-full resize-none rounded-xl border border-white/10 bg-zinc-950/75 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/40"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-zinc-400">
                  {sentNotice
                    ? "Opening your email client..."
                    : "Opens your default email client"}
                </span>
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.28)] transition-colors hover:bg-red-500"
                >
                  <Send className="h-3.5 w-3.5 shrink-0" />
                  <span>Send Email</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </CanvasFrame>
  );
}
