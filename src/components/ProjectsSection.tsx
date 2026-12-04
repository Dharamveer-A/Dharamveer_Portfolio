"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, X } from "lucide-react";
import { dharamveerData, type ProjectItem } from "@/data/portfolio";
import { SectionHeading, SectionWrapper } from "./CanvasFrame";
import { TypedText } from "./SwarmContext";
import { GitHubIcon } from "./SocialIcons";

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  return (
    <>
      <SectionWrapper id="projects">
        <SectionHeading
          dragId="projHeader"
          title="Selected Projects"
          subtitle="End-to-end builds across real-time computer vision, encrypted cloud drives, NLP skill analytics, and FastAPI services."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {dharamveerData.projects.map((project, idx) => {
            const dragId = `proj${idx}`;

            return (
              <div key={project.id} data-drag-slot={dragId}>
                <article
                  data-drag-el={dragId}
                  data-built="false"
                  onClick={() => setSelectedProject(project)}
                  className="glass-panel group/card flex h-full cursor-pointer flex-col justify-between rounded-[28px] p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-red-500/45"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 font-medium text-red-300">
                        {project.category}
                      </span>
                      <span className="text-zinc-400">{project.year}</span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="min-h-[1.35em] font-display text-xl font-bold tracking-tight text-white transition-colors group-hover/card:text-red-300">
                          <TypedText
                            id={`proj-title-${idx}`}
                            text={project.name}
                          />
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-zinc-400">
                          {project.subtitle}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:text-red-400" />
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-zinc-300">
                      {project.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.metrics.map((metric) => (
                        <span
                          key={metric}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-200"
                        >
                          {metric}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div
                      className="flex items-center gap-2 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-zinc-100 backdrop-blur-md transition-colors hover:border-red-500/45 hover:bg-white/[0.12]"
                      >
                        Details
                      </button>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.name} GitHub repository`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-zinc-300 transition-colors hover:border-red-500/45 hover:text-white"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                      </a>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.name} live demo`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-500/35 bg-red-500/15 text-red-300 transition-colors hover:bg-red-500/25"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </SectionWrapper>

      {/* Frosted Glass Project Details Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedProject.name} details`}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-white/15 bg-[#111218]/95 p-6 text-zinc-100 shadow-[0_32px_90px_rgba(0,0,0,0.88)] backdrop-blur-2xl sm:p-7"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-red-400">
                    {selectedProject.category}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
                    {selectedProject.name}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {selectedProject.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-300 hover:bg-white/[0.14] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Problem
                  </h4>
                  <p className="mt-1 leading-relaxed text-zinc-300">
                    {selectedProject.problem}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Architecture
                  </h4>
                  <p className="mt-1 leading-relaxed text-zinc-300">
                    {selectedProject.architecture}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Key Highlights
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-zinc-200">
                    {selectedProject.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Technologies
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedProject.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10 pt-4">
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.12] hover:text-white"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>View Repository</span>
                </a>
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-700 px-4 py-2 text-xs font-semibold text-white hover:from-red-500 hover:to-rose-600"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open Live App</span>
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
