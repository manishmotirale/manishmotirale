"use client";

import React, { useEffect, useRef } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  X,
} from "lucide-react";
import { GithubIcon } from "./BrandIcons";
import type { FeaturedProject } from "@/data/portfolio";
import { ProjectPreviewArt } from "./ProjectPreviewArt";

interface ProjectDetailDrawerProps {
  project: FeaturedProject | null;
  onClose: () => void;
  onSelectSlug?: (slug: FeaturedProject["slug"]) => void;
  allProjects: FeaturedProject[];
  availableScreenshots: Record<string, boolean>;
}

export function ProjectDetailDrawer({
  project,
  onClose,
  onSelectSlug,
  allProjects,
  availableScreenshots,
}: ProjectDetailDrawerProps) {
  const drawerScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (project && drawerScrollRef.current) {
      drawerScrollRef.current.scrollTop = 0;
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (
        (e.key === "ArrowRight" || e.key === "ArrowLeft") &&
        onSelectSlug
      ) {
        const idx = allProjects.findIndex((p) => p.slug === project.slug);
        if (idx === -1) return;
        const nextIdx =
          e.key === "ArrowRight"
            ? (idx + 1) % allProjects.length
            : (idx - 1 + allProjects.length) % allProjects.length;
        const nextProj = allProjects[nextIdx];
        if (nextProj) onSelectSlug(nextProj.slug);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [project, onClose, onSelectSlug, allProjects]);

  if (!project) return null;

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject =
    allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIdx + 1) % allProjects.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-drawer-title"
      data-lenis-prevent
      className="fixed inset-0 z-[60] flex items-center justify-end bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={drawerScrollRef}
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto overscroll-contain border-l border-[#ef4444]/35 bg-[#0a0a0c] p-5 sm:p-7 shadow-[-24px_0_80px_rgba(0,0,0,0.9)]"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#f5f0e6]/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#ef4444]">
              ARSENAL // 0{currentIdx + 1}
            </span>
            {project.badge && (
              <span className="rounded-full border border-[#ef4444]/40 bg-[#7f1d1d]/30 px-2.5 py-0.5 font-mono text-[11px] text-[#fca5a5]">
                {project.badge}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5f0e6]/15 bg-[#141414] px-3 py-1.5 font-mono text-xs text-[#f5f0e6] transition hover:border-[#ef4444] cursor-pointer"
          >
            <X className="h-4 w-4 text-[#ef4444]" />
            ESC
          </button>
        </div>

        {/* Title + Plain-English Pitch */}
        <div className="mt-5">
          <h2
            id="project-drawer-title"
            className="font-heading text-2xl sm:text-3xl font-bold text-[#f5f0e6]"
          >
            {project.title}
          </h2>
          <p className="mt-1 text-sm font-medium text-[#ef4444]">
            {project.subtitle}
          </p>

          <div className="mt-4 rounded-xl border border-[#ef4444]/30 bg-[#141414]/90 p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#a3a3a3]">
              In Plain English
            </p>
            <p className="mt-1 text-sm sm:text-base font-medium text-[#f5f0e6]">
              &ldquo;{project.pitch}&rdquo;
            </p>
          </div>
        </div>

        {/* Screenshot / Preview Slot */}
        <div className="mt-5">
          <ProjectPreviewArt
            project={project}
            hasCustomScreenshot={Boolean(availableScreenshots[project.slug])}
          />
        </div>

        {/* Action Buttons — strictly rendered ONLY when real URLs exist */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#ef4444]/80 bg-[#dc2626] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(220,38,38,0.35)] transition hover:bg-[#b91c1c]"
            >
              <GithubIcon className="h-4 w-4" aria-hidden="true" />
              View GitHub Repository
            </a>
          )}

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#f5f0e6]/20 bg-[#141414] px-4 py-2.5 text-sm font-semibold text-[#f5f0e6] transition hover:border-[#ef4444]"
            >
              <ExternalLink className="h-4 w-4 text-[#ef4444]" aria-hidden="true" />
              Open Live Demo
            </a>
          )}

          {!project.repoUrl && !project.liveUrl && (
            <span className="rounded-lg border border-[#f5f0e6]/12 bg-[#141414] px-3.5 py-2 font-mono text-xs text-[#a3a3a3]">
              Repository link pending public release — full architecture summary below
            </span>
          )}
        </div>

        {/* Detailed Overview */}
        <div className="mt-6">
          <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#a3a3a3]">
            Overview
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#d4d4d8]">
            {project.description}
          </p>
        </div>

        {/* Key Features */}
        <div className="mt-6">
          <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#a3a3a3]">
            Key Engineering Features
          </h3>
          <ul className="mt-3 space-y-2.5">
            {project.features.map((feat) => (
              <li
                key={feat}
                className="flex items-start gap-2.5 text-sm text-[#f5f0e6]/90"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#ef4444]"
                  aria-hidden="true"
                />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tech Stack Chips */}
        <div className="mt-6">
          <h3 className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#a3a3a3]">
            <Layers className="h-3.5 w-3.5 text-[#ef4444]" aria-hidden="true" />
            Tech Stack
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {project.tech.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[#f5f0e6]/14 bg-[#141414] px-2.5 py-1 font-mono text-xs text-[#f5f0e6]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Prev / Next Switcher */}
        {onSelectSlug && prevProject && nextProject && (
          <div className="mt-8 flex items-center justify-between border-t border-[#f5f0e6]/10 pt-4">
            <button
              type="button"
              onClick={() => onSelectSlug(prevProject.slug)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5f0e6]/12 bg-[#141414] px-3 py-2 font-mono text-xs text-[#a3a3a3] transition hover:border-[#ef4444]/60 hover:text-[#f5f0e6] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 text-[#ef4444]" />
              {prevProject.title}
            </button>

            <button
              type="button"
              onClick={() => onSelectSlug(nextProject.slug)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5f0e6]/12 bg-[#141414] px-3 py-2 font-mono text-xs text-[#a3a3a3] transition hover:border-[#ef4444]/60 hover:text-[#f5f0e6] cursor-pointer"
            >
              {nextProject.title}
              <ChevronRight className="h-4 w-4 text-[#ef4444]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
