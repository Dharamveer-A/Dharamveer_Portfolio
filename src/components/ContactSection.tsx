"use client";

import React, { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, Phone, Send } from "lucide-react";
import { dharamveerData } from "@/data/portfolio";
import { SectionHeading, SectionWrapper } from "./CanvasFrame";
import { InteractiveGlass } from "./InteractiveGlass";
import { TypedText } from "./SwarmContext";

export function ContactSection() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [sentNotice, setSentNotice] = useState(false);

  const { profile } = dharamveerData;

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS context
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

  const directChannels = [
    {
      key: "email",
      label: "Email",
      value: profile.email,
      href: `mailto:${profile.email}`,
      copyable: true,
      external: false,
    },
    {
      key: "phone",
      label: "Phone",
      value: profile.phone,
      href: `tel:${profile.phone.replace(/\s+/g, "")}`,
      copyable: true,
      external: false,
    },
    {
      key: "github",
      label: "GitHub",
      value: `github.com/${profile.handle}`,
      href: profile.links.github,
      copyable: false,
      external: true,
    },
    {
      key: "linkedin",
      label: "LinkedIn",
      value: "Dharamveer A",
      href: profile.links.linkedin,
      copyable: false,
      external: true,
    },
    {
      key: "leetcode",
      label: "LeetCode",
      value: `@${dharamveerData.leetcode.username} · ${dharamveerData.leetcode.totalSolved} solved`,
      href: profile.links.leetcode,
      copyable: false,
      external: true,
    },
    {
      key: "devfolio",
      label: "Devfolio",
      value: "devfolio.co/@DharamveerA",
      href: profile.links.devfolio,
      copyable: false,
      external: true,
    },
  ];

  return (
    <SectionWrapper id="contact">
      <SectionHeading
        dragId="contactHeader"
        title="Get in Touch"
        subtitle="Available for AI/ML, backend, and software engineering internships or technical collaborations."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Interactive Glass Contact Directory */}
        <div data-drag-slot="contactInfo" className="min-w-0 lg:col-span-6">
          <div data-drag-el="contactInfo" data-built="false" className="h-full">
            <InteractiveGlass className="glass-panel ios-card flex h-full flex-col justify-between p-5 sm:p-6">
              <div>
                <h3 className="min-h-[1.6em] font-display text-xl font-bold text-white">
                  <TypedText
                    id="contact-heading"
                    text="Open to AI/ML, Backend & SWE Internships."
                  />
                </h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  Reach out directly via email, phone, or developer profiles.
                </p>

                <div className="mt-5 space-y-2.5">
                  {directChannels.map((item) => (
                    <div
                      key={item.key}
                      className="group/link ios-inner flex items-center justify-between gap-2 border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm transition-all hover:border-red-500/45 hover:bg-white/[0.08]"
                    >
                      <a
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        className="min-w-0 flex-1"
                      >
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          {item.label}
                        </span>
                        <span className="block truncate font-medium text-zinc-100">
                          {item.value}
                        </span>
                      </a>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.copyable && (
                          <button
                            type="button"
                            onClick={() => copyValue(item.key, item.value)}
                            aria-label={`Copy ${item.label}`}
                            className="ios-chip inline-flex items-center gap-1 border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-red-500/45 hover:text-white active:scale-[0.94]"
                          >
                            {copiedKey === item.key ? (
                              <>
                                <Check className="h-3 w-3 text-red-400" />
                                <span className="text-red-300">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                        <a
                          href={item.href}
                          target={item.external ? "_blank" : undefined}
                          rel={item.external ? "noopener noreferrer" : undefined}
                          aria-label={`Open ${item.label}`}
                          className="p-1 text-zinc-500 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:text-red-400"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                  <Phone className="h-3.5 w-3.5 text-red-400" />
                  {profile.location}
                </span>
              </div>
            </InteractiveGlass>
          </div>
        </div>

        {/* Interactive Frosted Glass Message Card */}
        <div data-drag-slot="contactForm" className="min-w-0 lg:col-span-6">
          <div data-drag-el="contactForm" data-built="false" className="h-full">
            <InteractiveGlass
              tilt={false}
              className="glass-panel ios-card h-full p-5 sm:p-6"
            >
              <form
                onSubmit={handleQuickMailto}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Mail className="h-4 w-4 text-red-400" />
                      <span className="font-display text-base">
                        Send a Message
                      </span>
                    </div>
                    <span className="text-xs text-zinc-400 truncate">
                      {profile.email}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="contact-sender"
                        className="mb-1.5 block text-xs font-medium text-zinc-300"
                      >
                        Your Name or Organization
                      </label>
                      <input
                        id="contact-sender"
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Alex · Placement / Engineering Team"
                        className="ios-pill w-full border border-white/[0.1] bg-black/35 px-4 py-3 text-base sm:text-sm text-white placeholder:text-zinc-500 backdrop-blur-md transition-colors focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/40"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-xs font-medium text-zinc-300"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share details about an internship opportunity, project, or collaboration..."
                        className="ios-pill w-full resize-none border border-white/[0.1] bg-black/35 px-4 py-3 text-base sm:text-sm text-white placeholder:text-zinc-500 backdrop-blur-md transition-colors focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/40"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-zinc-400">
                    {sentNotice
                      ? "Opening your email client..."
                      : message.trim().length > 0
                        ? `${message.trim().length} characters ready`
                        : "Opens your default email client directly"}
                  </span>

                  <div className="flex items-center gap-2">
                    {(senderName || message) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSenderName("");
                          setMessage("");
                        }}
                        className="ios-pill border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.09] hover:text-white active:scale-[0.96]"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      type="submit"
                      className="ios-pill inline-flex shrink-0 items-center gap-2 bg-gradient-to-r from-red-600 to-rose-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_28px_rgba(220,38,38,0.28)] transition-all hover:-translate-y-0.5 hover:from-red-500 hover:to-rose-600 active:scale-[0.96]"
                    >
                      <Send className="h-3.5 w-3.5 shrink-0" />
                      <span>Send Email</span>
                    </button>
                  </div>
                </div>
              </form>
            </InteractiveGlass>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
