"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Cloud,
  ExternalLink,
  ScanFace,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { dharamveerData, type ProjectItem } from "@/data/portfolio";
import { SectionHeading, SectionWrapper } from "./CanvasFrame";
import { InteractiveGlass } from "./InteractiveGlass";
import { TypedText } from "./SwarmContext";
import { GitHubIcon } from "./SocialIcons";

const PROJECT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "smart-attendance": ScanFace,
  telecloud: Cloud,
  "skillgap-ai": Sparkles,
  uniora: ShieldCheck,
};

type ProjectFilter = "all" | "ai" | "systems";

const FILTER_OPTIONS: Array<{ id: ProjectFilter; label: string }> = [
  { id: "all", label: "All Projects" },
  { id: "ai", label: "AI / ML & Vision" },
  { id: "systems", label: "Full-Stack & Systems" },
];

export function ProjectsSection() {
  const prefersReducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const visibleProjects = dharamveerData.projects.filter((project) => {
    if (filter === "all") return true;
    const isAi =
      project.id === "smart-attendance" ||
      project.id === "skillgap-ai" ||
      project.id === "uniora";
    if (filter === "ai") return isAi;
    return project.id === "telecloud" || project.id === "uniora";
  });

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      } else if (e.key === "ArrowRight") {
        const idx = dharamveerData.projects.findIndex(
          (p) => p.id === selectedProject.id
        );
        const next =
          dharamveerData.projects[(idx + 1) % dharamveerData.projects.length];
        setSelectedProject(next);
      } else if (e.key === "ArrowLeft") {
        const idx = dharamveerData.projects.findIndex(
          (p) => p.id === selectedProject.id
        );
        const prev =
          dharamveerData.projects[
            (idx - 1 + dharamveerData.projects.length) %
              dharamveerData.projects.length
          ];
        setSelectedProject(prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const stepSelectedProject = (delta: 1 | -1) => {
    if (!selectedProject) return;
    const idx = dharamveerData.projects.findIndex(
      (p) => p.id === selectedProject.id
    );
    const nextIdx =
      (idx + delta + dharamveerData.projects.length) %
      dharamveerData.projects.length;
    setSelectedProject(dharamveerData.projects[nextIdx]);
  };

  const filterControls = (
    <div
      role="tablist"
      aria-label="Filter projects by category"
      className="ios-bar inline-flex w-fit flex-wrap items-center gap-1 border border-white/[0.1] bg-white/[0.045] p-1.5 backdrop-blur-xl"
    >
      {FILTER_OPTIONS.map((opt) => {
        const active = filter === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setFilter(opt.id)}
            className={`ios-chip relative px-3.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.96] ${
              active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {active && (
              <motion.span
                layoutId="proj-filter-pill"
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 30 }
                }
                aria-hidden="true"
                className="ios-chip absolute inset-0 -z-10 border border-red-500/35 bg-red-500/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <SectionWrapper id="projects">
        <SectionHeading
          dragId="projHeader"
          title="Selected Projects"
          subtitle="End-to-end builds across real-time computer vision, encrypted cloud drives, NLP skill analytics, and FastAPI services."
          action={filterControls}
        />

        <div className="grid gap-5 md:grid-cols-2">
          {visibleProjects.map((project, idx) => {
            const dragId = `proj${idx}`;
            const ProjectIcon = PROJECT_ICONS[project.id] ?? Sparkles;

            return (
              <motion.div
                key={project.id}
                layout
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 360, damping: 28 }
                }
                data-drag-slot={dragId}
              >
                <div
                  data-drag-el={dragId}
                  data-built={filter === "all" ? "false" : "true"}
                  className="h-full"
                >
                  <InteractiveGlass
                    onClick={() => setSelectedProject(project)}
                    className="glass-panel ios-card group/card flex h-full cursor-pointer flex-col justify-between p-5 sm:p-6 transition-colors duration-300 hover:border-red-500/45 active:scale-[0.99]"
                  >
                    <div>
                      <div className="mb-3.5 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="ios-icon flex h-8 w-8 shrink-0 items-center justify-center border border-red-500/30 bg-red-500/12 text-red-400 transition-all duration-300 group-hover/card:scale-110 group-hover/card:border-red-400/60 group-hover/card:bg-red-500/20">
                            <ProjectIcon className="h-4 w-4" />
                          </span>
                          <span className="ios-chip border border-red-500/30 bg-red-500/10 px-3 py-1 font-medium text-red-300">
                            {project.category}
                          </span>
                        </div>
                        <span className="text-zinc-400">{project.year}</span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="min-h-[1.35em] font-display text-xl font-bold tracking-tight text-white transition-colors group-hover/card:text-red-300">
                            {filter === "all" ? (
                              <TypedText
                                id={`proj-title-${idx}`}
                                text={project.name}
                              />
                            ) : (
                              project.name
                            )}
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
                            className="ios-chip border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-200"
                          >
                            {metric}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="ios-chip bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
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
                          className="ios-chip border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-zinc-100 backdrop-blur-md transition-all hover:border-red-500/45 hover:bg-white/[0.12] active:scale-[0.95]"
                        >
                          Details
                        </button>
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.name} GitHub repository`}
                          className="ios-chip inline-flex h-8 w-8 items-center justify-center border border-white/15 bg-white/[0.05] text-zinc-300 transition-all hover:border-red-500/45 hover:text-white active:scale-[0.94]"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                        </a>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.name} live demo`}
                            className="ios-chip inline-flex h-8 w-8 items-center justify-center border border-red-500/35 bg-red-500/15 text-red-300 transition-all hover:bg-red-500/25 active:scale-[0.94]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </InteractiveGlass>
                </div>
              </motion.div>
            );
          })}
        </div>
      </SectionWrapper>

      {/* Interactive iOS Squircle Frosted Project Modal */}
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
              className="ios-shell relative max-h-[88dvh] w-full max-w-xl overflow-y-auto border border-white/15 bg-[#111218]/95 p-6 text-zinc-100 shadow-[0_32px_90px_rgba(0,0,0,0.88)] backdrop-blur-2xl sm:p-7"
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
                  className="ios-icon inline-flex h-9 w-9 items-center justify-center border border-white/15 bg-white/[0.06] text-zinc-300 transition-transform hover:bg-white/[0.14] hover:text-white active:scale-[0.94]"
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

                <div className="ios-inner border border-white/[0.08] bg-white/[0.04] p-4">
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
                        className="ios-chip border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepSelectedProject(-1)}
                    aria-label="Previous project"
                    className="ios-chip inline-flex items-center gap-1 border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-zinc-300 hover:border-red-500/45 hover:text-white active:scale-[0.95]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSelectedProject(1)}
                    aria-label="Next project"
                    className="ios-chip inline-flex items-center gap-1 border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-zinc-300 hover:border-red-500/45 hover:text-white active:scale-[0.95]"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ios-pill inline-flex items-center gap-2 border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.12] hover:text-white"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>View Repository</span>
                  </a>
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ios-pill inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-700 px-4 py-2 text-xs font-semibold text-white hover:from-red-500 hover:to-rose-600"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open Live App</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
