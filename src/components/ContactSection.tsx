"use client";

import React, { useState } from "react";
import { Check, Code2, Copy, ExternalLink, Mail, Phone, Send } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { CanvasFrame } from "./CanvasFrame";
import { useSwarm } from "./SwarmContext";
import { GitHubIcon, LinkedInIcon } from "./SocialIcons";

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [sentNotice, setSentNotice] = useState(false);

  const { profile } = dharamveerData;
  const { pieces } = useSwarm();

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
      framePiece="contactHeader"
      label="Frame 05 / Contact & Links"
      dimensions="Tirupur / Coimbatore, India"
    >
      <div className="grid gap-6 p-4 sm:gap-8 sm:p-8 lg:grid-cols-12 lg:p-10">
        <div data-cursor-target="contact-info" className="lg:col-span-6">
          <div
            data-piece={pieces.contactInfo}
            style={
              {
                "--dx": "-220px",
                "--dy": "90px",
                "--rot": "-2.5deg",
              } as React.CSSProperties
            }
            className="drag-piece flex h-full flex-col justify-between"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 font-mono text-xs font-medium text-[#0D99FF]">
                <Mail className="h-3.5 w-3.5" />
                Get in touch
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-[-0.025em] text-zinc-950 sm:text-3xl">
                Open to AI/ML, Backend & SWE Internships.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                Reach out for internships, research collaborations, or technical
                projects. Always happy to connect and build something impactful.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-zinc-400" />
                  {profile.phone}
                </span>
                <span>·</span>
                <span>{profile.email}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-[#121417] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0D99FF]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-300" />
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 hover:border-zinc-900 hover:text-zinc-950"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                GitHub
              </a>
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 hover:border-[#0A66C2] hover:text-[#0A66C2]"
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
                LinkedIn
              </a>
              <a
                href={profile.links.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 hover:border-amber-500 hover:text-amber-700"
              >
                <Code2 className="h-3.5 w-3.5 text-amber-500" />
                LeetCode
              </a>
              <a
                href={profile.links.devfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 hover:border-[#0D99FF] hover:text-[#0D99FF]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Devfolio
              </a>
            </div>
          </div>
        </div>

        {/* Quick Email Draft */}
        <div data-cursor-target="contact-form" className="lg:col-span-6">
          <form
            onSubmit={handleQuickMailto}
            data-piece={pieces.contactForm}
            style={
              {
                "--dx": "220px",
                "--dy": "90px",
                "--rot": "2.5deg",
              } as React.CSSProperties
            }
            data-no-ping
            className="drag-piece rounded-2xl border border-zinc-200 bg-[#FAFAFC] p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-zinc-500">
              <span className="whitespace-nowrap">Quick Note</span>
              <span className="truncate">mailto: {profile.email}</span>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your name or company"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#0D99FF] focus:outline-none"
              />
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a message about an internship, hackathon, or collaboration..."
                className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#0D99FF] focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-zinc-500">
                  {sentNotice
                    ? "Opening your email client..."
                    : "Opens your default email client"}
                </span>
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0D99FF] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#0B84DF]"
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
