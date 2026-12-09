"use client";

import React from "react";
import {
  Award,
  Box,
  Briefcase,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import {
  ACHIEVEMENTS,
  COLLEGE_LIFE,
  EDUCATION,
  EMAIL_ADDRESS,
  EMAIL_MAILTO,
  EXPERIENCE,
  FEATURED_PROJECTS,
  GITHUB_URL,
  HOBBIES,
  LEETCODE_URL,
  LINKEDIN_URL,
  MORE_ON_GITHUB,
  PROFILE,
  RESUME_URL,
  SKILL_GROUPS,
  STAT_ORBS,
  STATIONS,
  type FeaturedProject,
} from "@/data/portfolio";
import { PortraitCard } from "@/components/ui/PortraitCard";
import { ProjectPreviewArt } from "@/components/ui/ProjectPreviewArt";
import { ContactTerminalForm } from "@/components/ui/ContactTerminalForm";
import { DebugNotebookEasterEgg } from "@/components/ui/DebugNotebookEasterEgg";
import { MagneticButton } from "@/components/ui/MagneticButton";

interface QuickViewPageProps {
  webglSupported: boolean;
  onLaunch3D: () => void;
  onOpenProject: (project: FeaturedProject) => void;
  hasCutoutPortrait: boolean;
  availableScreenshots: Record<string, boolean>;
}

export function QuickViewPage({
  webglSupported,
  onLaunch3D,
  onOpenProject,
  hasCutoutPortrait,
  availableScreenshots,
}: QuickViewPageProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050507] pt-20 pb-20 text-[#f5f0e6]">
      {/* ====================================================================
          ARCHITECTURAL OBSIDIAN & CRIMSON BACKDROP (WebGL-Free, GPU CSS)
      ==================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Ambient Crimson & Deep-Garnet Nebula Pools */}
        <div
          className="qv-aurora-orb absolute -left-32 -top-28 h-[520px] w-[520px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(220,38,38,0.34) 0%, rgba(127,29,29,0.14) 48%, transparent 72%)",
          }}
        />
        <div
          className="qv-aurora-orb absolute -right-36 top-[22%] h-[580px] w-[580px] rounded-full opacity-45 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(239,68,68,0.26) 0%, rgba(127,29,29,0.12) 50%, transparent 74%)",
            animationDelay: "-7s",
          }}
        />
        <div
          className="absolute bottom-[-140px] left-1/2 h-[440px] w-[860px] -translate-x-1/2 rounded-full opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse, rgba(220,38,38,0.28) 0%, rgba(127,29,29,0.1) 52%, transparent 76%)",
          }}
        />

        {/* Dual-Scale Architectural Blueprint Grid */}
        <div className="qv-blueprint-grid absolute inset-0" />

        {/* Subtle Architectural HUD Framing Lines & Corner Crosshairs */}
        <div className="absolute inset-y-0 left-6 hidden w-px bg-gradient-to-b from-transparent via-[#ef4444]/20 to-transparent xl:block" />
        <div className="absolute inset-y-0 right-6 hidden w-px bg-gradient-to-b from-transparent via-[#ef4444]/20 to-transparent xl:block" />

        {/* Lower Perspective Command Floor Echoing the 3D World */}
        <div className="qv-perspective-floor absolute inset-x-[-20%] bottom-0 h-72 opacity-60" />

        {/* Soft Edge Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, transparent 52%, rgba(4,4,6,0.78) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl space-y-14 px-4 sm:px-6">
        {/* ================================================================
            1. HERO + 30-SECOND RECRUITER BRIEF
        ================================================================ */}
        <section
          id="station-hero"
          aria-labelledby="qv-hero-heading"
          className="scroll-mt-24 rounded-3xl border border-[#ef4444]/22 bg-[#0b0b0f]/78 p-6 sm:p-10 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.82)]"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ef4444]/40 bg-[#7f1d1d]/30 px-3 py-1 font-mono text-xs text-[#fca5a5]">
                  <Sparkles className="h-3.5 w-3.5 text-[#ef4444]" />
                  Recruiter Quick View · 60-Second Executive Brief
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f5f0e6]/12 bg-[#141414] px-3 py-1 font-mono text-xs text-[#a3a3a3]">
                  <MapPin className="h-3.5 w-3.5 text-[#ef4444]" />
                  {PROFILE.location}
                </span>
              </div>

              <div>
                <h1
                  id="qv-hero-heading"
                  className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#f5f0e6]"
                >
                  {PROFILE.fullName}
                </h1>
                <p className="mt-2 font-mono text-sm sm:text-base text-[#ef4444]">
                  {PROFILE.typedSubtitle}
                </p>
                <p className="mt-3 text-base sm:text-lg font-medium text-[#f5f0e6]/95">
                  {STATIONS[0]?.headline}
                </p>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-[#d4d4d8]">
                {PROFILE.summary}
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticButton
                  href={RESUME_URL}
                  download="Manish_Motirale_Resume.pdf"
                  variant="primary"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Resume (PDF)
                </MagneticButton>

                {webglSupported && (
                  <MagneticButton
                    onClick={onLaunch3D}
                    variant="secondary"
                  >
                    <Box className="h-4 w-4 text-[#ef4444]" aria-hidden="true" />
                    Explore in 3D
                  </MagneticButton>
                )}

                <MagneticButton href="#station-contact" variant="secondary">
                  <Mail className="h-4 w-4 text-[#ef4444]" aria-hidden="true" />
                  Contact Me
                </MagneticButton>
              </div>

              {/* Quick Social Strip */}
              <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs text-[#a3a3a3]">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#f5f0e6]"
                >
                  <GithubIcon className="h-4 w-4 text-[#ef4444]" />
                  github.com/manishmotirale
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#f5f0e6]"
                >
                  <LinkedinIcon className="h-4 w-4 text-[#ef4444]" />
                  LinkedIn
                </a>
                <a
                  href={LEETCODE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#f5f0e6]"
                >
                  <Code2 className="h-4 w-4 text-[#ef4444]" />
                  LeetCode
                </a>
                <a
                  href={EMAIL_MAILTO}
                  className="inline-flex items-center gap-1.5 hover:text-[#f5f0e6]"
                >
                  <Mail className="h-4 w-4 text-[#ef4444]" />
                  {EMAIL_ADDRESS}
                </a>
              </div>
            </div>

            <div className="lg:col-span-4">
              <PortraitCard hasCutoutPortrait={hasCutoutPortrait} />
            </div>
          </div>

          {/* 30-Second Summary Panel */}
          <div
            id="station-about"
            className="mt-8 scroll-mt-24 rounded-2xl border border-[#ef4444]/25 bg-[#141414]/90 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f5f0e6]/10 pb-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-[#ef4444]">
                30-SECOND RECRUITER SUMMARY
              </h2>
              <span className="font-mono text-xs text-[#a3a3a3]">
                Languages: {PROFILE.spokenLanguages.join(" · ")}
              </span>
            </div>

            <div className="mt-4 grid gap-6 md:grid-cols-12">
              <div className="md:col-span-7 space-y-2.5">
                <p className="text-sm font-medium text-[#f5f0e6]">
                  {PROFILE.thirtySecondSummary.whoIAm}
                </p>
                <ul className="space-y-1.5">
                  {PROFILE.thirtySecondSummary.strongestProof.map((proof) => (
                    <li
                      key={proof}
                      className="flex items-start gap-2 text-sm text-[#d4d4d8]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ef4444]" />
                      <span>{proof}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-5 flex flex-col justify-between rounded-xl border border-[#f5f0e6]/10 bg-[#0a0a0c] p-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#a3a3a3]">
                    Open To Opportunities
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {PROFILE.thirtySecondSummary.openTo.map((role) => (
                      <span
                        key={role}
                        className="rounded-md border border-[#ef4444]/35 bg-[#7f1d1d]/25 px-2.5 py-1 font-mono text-xs text-[#f5f0e6]"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="mt-4 font-mono text-[11px] text-[#a3a3a3]">
                  Tagline: &ldquo;{PROFILE.githubTagline}&rdquo;
                </p>
              </div>
            </div>

            {/* 5 Stat Orbs Row */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {STAT_ORBS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#f5f0e6]/10 bg-[#09090b] p-3.5 text-center"
                >
                  <p className="font-heading text-2xl font-bold text-[#ef4444]">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-medium text-[#f5f0e6]">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-[#a3a3a3]">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            2. INDUSTRY EXPERIENCE + EDUCATION ("JOURNEY")
        ================================================================ */}
        <section
          id="station-journey"
          aria-labelledby="qv-experience-heading"
          className="scroll-mt-24 space-y-6"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#ef4444]">
              EXPERIENCE &amp; EDUCATION
            </p>
            <h2
              id="qv-experience-heading"
              className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-[#f5f0e6]"
            >
              {STATIONS[2]?.headline}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Internship Experience */}
            <div className="lg:col-span-7 space-y-4">
              {EXPERIENCE.map((exp) => (
                <article
                  key={`${exp.company}-${exp.role}`}
                  className="h-full rounded-2xl border border-[#ef4444]/30 bg-[#0b0b0f]/78 p-6 backdrop-blur-md"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#ef4444]/40 bg-[#7f1d1d]/30 text-[#ef4444]">
                        <Briefcase className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="font-heading text-lg font-bold text-[#f5f0e6]">
                          {exp.role}
                        </h3>
                        <p className="text-sm font-medium text-[#ef4444]">
                          {exp.company}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#f5f0e6]/14 bg-[#141414] px-3 py-1 font-mono text-xs text-[#f5f0e6]">
                      {exp.period}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[#a3a3a3]">{exp.summary}</p>

                  <ul className="mt-4 space-y-2.5">
                    {exp.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#d4d4d8]"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef4444]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Education */}
            <div className="lg:col-span-5 space-y-3.5">
              {EDUCATION.map((edu) => (
                <article
                  key={edu.degree}
                  className="rounded-2xl border border-[#f5f0e6]/12 bg-[#0b0b0f]/78 p-5 backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 shrink-0 text-[#ef4444]" />
                      <h3 className="font-heading text-base font-bold text-[#f5f0e6]">
                        {edu.degree}
                      </h3>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#a3a3a3]">
                      {edu.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#d4d4d8]">
                    {edu.institution}
                  </p>
                  <p className="text-xs text-[#a3a3a3]">
                    {edu.boardOrUniversity}
                  </p>
                  <div className="mt-3 inline-block rounded-md border border-[#ef4444]/35 bg-[#7f1d1d]/25 px-2.5 py-1 font-mono text-xs font-semibold text-[#fca5a5]">
                    {edu.score}
                  </div>
                  <ul className="mt-2.5 space-y-1">
                    {edu.highlights.map((h) => (
                      <li key={h} className="text-xs text-[#a3a3a3]">
                        • {h}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            3. FEATURED PROJECTS ("THE ARSENAL") + MORE ON GITHUB
        ================================================================ */}
        <section
          id="station-projects"
          aria-labelledby="qv-projects-heading"
          className="scroll-mt-24 space-y-8"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#ef4444]">
              THE ARSENAL // FEATURED PROJECTS
            </p>
            <h2
              id="qv-projects-heading"
              className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-[#f5f0e6]"
            >
              {STATIONS[3]?.headline}
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {FEATURED_PROJECTS.map((project) => (
              <article
                key={project.slug}
                className="flex flex-col justify-between rounded-2xl border border-[#f5f0e6]/14 bg-[#0b0b0f]/78 p-5 sm:p-6 backdrop-blur-md transition hover:border-[#ef4444]/55"
              >
                <div>
                  <ProjectPreviewArt
                    project={project}
                    hasCustomScreenshot={Boolean(
                      availableScreenshots[project.slug]
                    )}
                  />

                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-heading text-xl font-bold text-[#f5f0e6]">
                        {project.title}
                      </h3>
                      <p className="text-xs font-medium text-[#ef4444]">
                        {project.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 rounded-lg border border-[#f5f0e6]/10 bg-[#141414] p-3 text-sm font-medium text-[#f5f0e6]">
                    &ldquo;{project.pitch}&rdquo;
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#a3a3a3]">
                    {project.description}
                  </p>

                  <ul className="mt-3 space-y-1.5">
                    {project.features.slice(0, 3).map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-[#d4d4d8]"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ef4444]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 space-y-4 pt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map((t) => (
                      <span
                        key={t}
                        className="rounded border border-[#f5f0e6]/12 bg-[#141414] px-2 py-0.5 font-mono text-[11px] text-[#d4d4d8]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 border-t border-[#f5f0e6]/10 pt-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenProject(project)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#ef4444]/60 bg-[#141414] px-3.5 py-2 font-mono text-xs font-medium text-[#f5f0e6] transition hover:bg-[#dc2626] hover:text-white cursor-pointer"
                    >
                      Inspect Case Study
                    </button>

                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5f0e6]/15 bg-[#141414] px-3 py-2 font-mono text-xs text-[#d4d4d8] transition hover:border-[#ef4444] hover:text-[#f5f0e6]"
                      >
                        <GithubIcon className="h-3.5 w-3.5 text-[#ef4444]" />
                        GitHub
                      </a>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5f0e6]/15 bg-[#141414] px-3 py-2 font-mono text-xs text-[#d4d4d8] transition hover:border-[#ef4444] hover:text-[#f5f0e6]"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-[#ef4444]" />
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Secondary Grid: More on GitHub */}
          <div className="rounded-2xl border border-[#f5f0e6]/10 bg-[#0e0e10]/85 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ef4444]">
                  MORE ON GITHUB // VERIFIED REPOSITORIES
                </p>
                <h3 className="mt-1 font-heading text-xl font-bold text-[#f5f0e6]">
                  Additional Full-Stack, AI &amp; DSA Repositories
                </h3>
              </div>
              <a
                href={`${GITHUB_URL}?tab=repositories`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5f0e6]/14 bg-[#141414] px-3.5 py-2 font-mono text-xs text-[#f5f0e6] transition hover:border-[#ef4444]"
              >
                <FolderGit2 className="h-3.5 w-3.5 text-[#ef4444]" />
                Browse All 30+ Repos
              </a>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {MORE_ON_GITHUB.map((repo) => (
                <div
                  key={repo.name}
                  className="flex flex-col justify-between rounded-xl border border-[#f5f0e6]/10 bg-[#141414]/80 p-4 transition hover:border-[#ef4444]/45"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={repo.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-heading text-sm font-bold text-[#f5f0e6] hover:text-[#ef4444]"
                      >
                        {repo.name}
                      </a>
                      <span className="rounded border border-[#f5f0e6]/12 bg-[#050505] px-2 py-0.5 font-mono text-[10px] text-[#a3a3a3]">
                        {repo.language}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#a3a3a3]">
                      {repo.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-3 pt-2 font-mono text-[11px]">
                    <a
                      href={repo.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#d4d4d8] hover:text-[#ef4444]"
                    >
                      <GithubIcon className="h-3 w-3 text-[#ef4444]" />
                      Source
                    </a>
                    {repo.liveUrl && (
                      <a
                        href={repo.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#fca5a5] hover:text-[#ef4444]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Live
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            4. TECHNICAL SKILLS
        ================================================================ */}
        <section
          id="station-skills"
          aria-labelledby="qv-skills-heading"
          className="scroll-mt-24 space-y-6"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#ef4444]">
              TECHNICAL SKILLS
            </p>
            <h2
              id="qv-skills-heading"
              className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-[#f5f0e6]"
            >
              {STATIONS[4]?.headline}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.category}
                className="rounded-2xl border border-[#f5f0e6]/12 bg-[#0b0b0f]/78 p-5 backdrop-blur-md"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-[#f5f0e6]">
                    {group.category}
                  </h3>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#ef4444]">
                    {group.shortLabel}
                  </span>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[#f5f0e6]/12 bg-[#141414] px-2.5 py-1 font-mono text-xs text-[#f5f0e6]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================
            5. ACHIEVEMENTS, LEADERSHIP & CERTIFICATIONS
        ================================================================ */}
        <section
          id="station-achievements"
          aria-labelledby="qv-achievements-heading"
          className="scroll-mt-24 space-y-6"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#ef4444]">
              ACHIEVEMENTS &amp; LEADERSHIP
            </p>
            <h2
              id="qv-achievements-heading"
              className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-[#f5f0e6]"
            >
              {STATIONS[5]?.headline}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {ACHIEVEMENTS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#f5f0e6]/12 bg-[#0b0b0f]/78 p-5 backdrop-blur-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ef4444]/35 bg-[#7f1d1d]/25 px-2.5 py-0.5 font-mono text-[11px] text-[#fca5a5]">
                      <Award className="h-3 w-3 text-[#ef4444]" />
                      {item.highlight}
                    </span>
                    <span className="font-mono text-xs text-[#a3a3a3]">
                      {item.period}
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold text-[#f5f0e6]">
                    {item.title}
                  </h3>
                  <p className="text-xs font-medium text-[#ef4444]">
                    {item.organization}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#a3a3a3]">
                    {item.description}
                  </p>
                </div>

                {item.linkUrl && (
                  <div className="mt-4 pt-2">
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[#f5f0e6] hover:text-[#ef4444]"
                    >
                      {item.linkLabel ?? "View Proof"}
                      <ExternalLink className="h-3.5 w-3.5 text-[#ef4444]" />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* ================================================================
            6. BEYOND THE CODE + CONTACT
        ================================================================ */}
        <section
          id="station-contact"
          aria-labelledby="qv-contact-heading"
          className="scroll-mt-24 space-y-8"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#ef4444]">
              BEYOND THE CODE &amp; CONTACT
            </p>
            <h2
              id="qv-contact-heading"
              className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-[#f5f0e6]"
            >
              {STATIONS[6]?.headline}
            </h2>
          </div>

          {/* Hobbies & College Life Editable Memory Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...HOBBIES, ...COLLEGE_LIFE].map((card) => (
              <div
                key={card.id}
                className="rounded-2xl border border-dashed border-[#f5f0e6]/16 bg-[#0e0e10]/70 p-4"
              >
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#ef4444]">
                  {card.tag}
                </span>
                <h3 className="mt-1.5 font-heading text-base font-semibold text-[#f5f0e6]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#a3a3a3]">
                  {card.caption}
                </p>
              </div>
            ))}
          </div>

          {/* Easter Egg Black Notebook */}
          <DebugNotebookEasterEgg />

          {/* Contact Terminal Form */}
          <ContactTerminalForm />
        </section>

        {/* Footer */}
        <footer className="border-t border-[#f5f0e6]/10 pt-8 text-center font-mono text-xs text-[#a3a3a3]">
          <p>
            &copy; {new Date().getFullYear()} {PROFILE.fullName} · Built with
            Next.js, TypeScript, Tailwind CSS &amp; React Three Fiber.
          </p>
        </footer>
      </div>
    </div>
  );
}
