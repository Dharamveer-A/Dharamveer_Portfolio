"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Layers, X } from "lucide-react";
import { dharamveerData, type ProjectItem } from "@/data/portfolio";
import { CanvasFrame, CornerHandles } from "./CanvasFrame";
import { useSwarm, type PieceId } from "./SwarmContext";
import { GitHubIcon } from "./SocialIcons";

const PROJECT_OFFSETS: Array<{ dx: string; dy: string; rot: string }> = [
  { dx: "-500px", dy: "-180px", rot: "-8deg" },
  { dx: "500px", dy: "-180px", rot: "8deg" },
  { dx: "-500px", dy: "210px", rot: "7deg" },
  { dx: "500px", dy: "210px", rot: "-7deg" },
];

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const { pieces } = useSwarm();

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
      <CanvasFrame
        id="projects"
        framePiece="projHeader"
        label="Frame 03 / Selected Projects"
        dimensions="4 shipped builds"
      >
        <div className="p-4 sm:p-8 lg:p-10">
          <div
            className={`mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between transition-opacity duration-500 ${
              pieces.projHeader === "landed" ? "opacity-100" : "opacity-0"
            }`}
          >
            <div>
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                Featured Engineering Projects
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Click any project component to inspect problem framing,
                architecture, and GitHub source.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500">
              ◇ {dharamveerData.projects.length} components
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {dharamveerData.projects.map((project, idx) => {
              const pieceId = `proj${idx}` as PieceId;
              const offset = PROJECT_OFFSETS[idx] ?? PROJECT_OFFSETS[0];

              return (
                <div key={project.id} data-cursor-target={`proj-${idx}`}>
                  <article
                    data-piece={pieces[pieceId]}
                    style={
                      {
                        "--dx": offset.dx,
                        "--dy": offset.dy,
                        "--rot": offset.rot,
                      } as React.CSSProperties
                    }
                    onClick={() => setSelectedProject(project)}
                    className="drag-piece group/card relative flex h-full cursor-pointer flex-col justify-between rounded-xl border border-white/[0.08] bg-[#131822] p-5 sm:p-6 hover:-translate-y-0.5 hover:border-sky-400/55 hover:bg-[#171E2B] hover:shadow-[0_18px_38px_-14px_rgba(56,189,248,0.25)]"
                  >
                    <CornerHandles
                      visible={pieces[pieceId] === "staged"}
                      color={project.accentColor}
                    />

                    <div>
                      <div className="mb-3 flex items-center justify-between font-mono text-xs">
                        <span
                          className="inline-flex items-center gap-1.5 font-medium"
                          style={{ color: project.accentColor }}
                        >
                          <Layers className="h-3.5 w-3.5" />
                          {project.category}
                        </span>
                        <span className="text-slate-500">{project.year}</span>
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-semibold tracking-tight text-white transition-colors group-hover/card:text-sky-300">
                            {project.name}
                          </h3>
                          <p className="font-mono text-xs text-slate-400">
                            {project.subtitle}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:text-sky-400" />
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {project.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.metrics.map((metric) => (
                          <span
                            key={metric}
                            className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] font-medium text-slate-200"
                          >
                            {metric}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div
                        className="flex items-center gap-1.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.name} GitHub repository`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-300 transition-colors hover:border-white/35 hover:text-white"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                        </a>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.name} live demo`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/25 bg-sky-400/10 text-sky-300 transition-colors hover:border-sky-400 hover:bg-sky-400/20"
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
        </div>
      </CanvasFrame>

      {/* Dark Glass Component Inspector Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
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
              data-no-ping
              className="relative max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-sky-400/35 bg-[#0F141D] p-5 text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-7"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span
                    className="font-mono text-xs font-medium"
                    style={{ color: selectedProject.accentColor }}
                  >
                    ◇ Component Inspector / {selectedProject.category}
                  </span>
                  <h3 className="mt-1 text-2xl font-bold tracking-tight text-white">
                    {selectedProject.name}
                  </h3>
                  <p className="font-mono text-xs text-slate-400">
                    {selectedProject.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close inspector"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    Problem
                  </h4>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {selectedProject.problem}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    Architecture
                  </h4>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {selectedProject.architecture}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    Key Highlights
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-slate-200">
                    {selectedProject.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    Stack Tokens
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedProject.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-white/10 pt-4">
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>View Repository</span>
                </a>
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300"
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
