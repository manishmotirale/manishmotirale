"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Hand,
  List,
  Loader2,
  Mail,
  MousePointerClick,
  RotateCw,
  Send,
  Sparkles,
  Terminal,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  ACHIEVEMENTS,
  COLLEGE_LIFE,
  EMAIL_ADDRESS,
  EMAIL_MAILTO,
  EXPERIENCE,
  FEATURED_PROJECTS,
  GITHUB_URL,
  HOBBIES,
  JOURNEY_MILESTONES,
  LEETCODE_URL,
  LINKEDIN_URL,
  MORE_ON_GITHUB,
  NOTEBOOK_EASTER_EGG,
  PROFILE,
  RESUME_URL,
  SKILL_GROUPS,
  STAT_ORBS,
  type FeaturedProject,
  type StationId,
} from "@/data/portfolio";
import type { HoveredSkillInfo } from "@/components/scenes/sceneTypes";
import { TypedSubtitle } from "@/components/ui/TypedSubtitle";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";

interface ThreeDStationSectionsProps {
  reducedMotion: boolean;
  onSwitchToQuickView: () => void;
  onNavigateStation: (id: StationId) => void;
  selectedStatIdx: number;
  onSelectStatOrb: (idx: number) => void;
  selectedMilestoneId: string;
  onSelectMilestone: (id: string) => void;
  onSelectProject: (project: FeaturedProject, index: number) => void;
  onRotateProjectRing: (deltaRadians: number) => void;
  hoveredSkill: HoveredSkillInfo | null;
  activeSkillCategory: string | null;
  onFilterSkillCategory: (category: string | null) => void;
  selectedAchievementId: string;
  onSelectAchievement: (id: string) => void;
  notebookOpen: boolean;
  onToggleNotebook: (next?: boolean) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ThreeDStationSections({
  reducedMotion,
  onSwitchToQuickView,
  onNavigateStation,
  selectedStatIdx,
  onSelectStatOrb,
  selectedMilestoneId,
  onSelectMilestone,
  onSelectProject,
  onRotateProjectRing,
  hoveredSkill,
  activeSkillCategory,
  onFilterSkillCategory,
  selectedAchievementId,
  onSelectAchievement,
  notebookOpen,
  onToggleNotebook,
}: ThreeDStationSectionsProps) {
  const [moreReposOpen, setMoreReposOpen] = useState(false);
  const [skillsSheetOpen, setSkillsSheetOpen] = useState(false);
  const [internLogOpen, setInternLogOpen] = useState(false);
  const [memoryIdx, setMemoryIdx] = useState(0);

  // Compact inline contact terminal state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [formStatus, setFormStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [formMsg, setFormMsg] = useState("");

  const activeStat = STAT_ORBS[selectedStatIdx] ?? STAT_ORBS[0]!;
  const activeMilestone =
    JOURNEY_MILESTONES.find((m) => m.id === selectedMilestoneId) ??
    JOURNEY_MILESTONES[5]!;
  const activeAchievement =
    ACHIEVEMENTS.find((a) => a.id === selectedAchievementId) ??
    ACHIEVEMENTS[0]!;

  const allMemories = [...HOBBIES, ...COLLEGE_LIFE];
  const currentMemory = allMemories[memoryIdx % allMemories.length]!;

  const handleCompactContactSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormStatus("error");
      setFormMsg("Enter your name (2+ chars).");
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setFormStatus("error");
      setFormMsg("Enter a valid email address.");
      return;
    }
    if (message.trim().length < 10) {
      setFormStatus("error");
      setFormMsg("Message needs at least 10 characters.");
      return;
    }

    setFormStatus("submitting");
    setFormMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          company,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (res.ok && data.ok) {
        setFormStatus("success");
        setFormMsg("Delivered! Manish will reply soon.");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setFormStatus("error");
        setFormMsg(data.error || `Email ${EMAIL_ADDRESS} directly.`);
      }
    } catch {
      setFormStatus("error");
      setFormMsg(`Network error — email ${EMAIL_ADDRESS}.`);
    }
  };

  return (
    <div className="pointer-events-none relative z-20 mx-auto max-w-7xl px-3 sm:px-6">
      {/* Screen-reader & SEO complete semantic index (zero visual clutter!) */}
      <div className="sr-only">
        <h1>
          {PROFILE.fullName} — {PROFILE.typedSubtitle}
        </h1>
        <p>{PROFILE.summary}</p>
        <h2>Experience</h2>
        {EXPERIENCE.map((exp) => (
          <div key={exp.company}>
            <h3>
              {exp.role} — {exp.company} ({exp.period})
            </h3>
            <ul>
              {exp.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
        <h2>Projects</h2>
        {FEATURED_PROJECTS.map((p) => (
          <div key={p.slug}>
            <h3>
              {p.title} — {p.subtitle}
            </h3>
            <p>{p.pitch}</p>
            {p.repoUrl && <a href={p.repoUrl}>{p.title} source code on GitHub</a>}
          </div>
        ))}
        <h2>Journey &amp; Education</h2>
        <ul>
          {JOURNEY_MILESTONES.map((m) => (
            <li key={m.id}>
              {m.period}: {m.title} — {m.subtitle}
            </li>
          ))}
        </ul>
        <h2>Achievements</h2>
        <ul>
          {ACHIEVEMENTS.map((a) => (
            <li key={a.id}>
              {a.title} ({a.period})
            </li>
          ))}
        </ul>
        <h2>Skills</h2>
        <ul>
          {SKILL_GROUPS.flatMap((g) => g.items).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>

      {/* ====================================================================
          STATION 1: HERO (80% OPEN 3D STAGE + ULTRA-SLEEK BOTTOM DOCK)
      ==================================================================== */}
      <section
        id="station-hero"
        data-station="hero"
        aria-label="Overview — Manish Motirale"
        className="flex min-h-[100dvh] flex-col justify-end pb-5 sm:pb-7 pt-20"
      >
        <div className="pointer-events-auto mx-auto w-full max-w-4xl rounded-2xl border border-[#f5f0e6]/12 bg-[#07070a]/72 px-4 py-4 sm:px-6 sm:py-5 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <TypedSubtitle
                text={PROFILE.typedSubtitle}
                reducedMotion={reducedMotion}
              />
              <p className="mt-1 font-mono text-[11px] text-[#a3a3a3]">
                Pune, IN · Open to{" "}
                <span className="text-[#f5f0e6]">
                  Full-Stack Roles · Internships · Open Source · Hackathons
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateStation("about")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#dc2626] px-3.5 py-2 font-mono text-xs font-semibold text-white shadow-[0_0_20px_rgba(220,38,38,0.45)] transition hover:bg-[#b91c1c] cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                Explore 3D
              </button>

              <button
                type="button"
                onClick={onSwitchToQuickView}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#f5f0e6]/15 bg-[#121216]/90 px-3 py-2 font-mono text-xs text-[#f5f0e6] transition hover:border-[#ef4444] cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5 text-[#ef4444]" />
                Quick View
              </button>

              <a
                href={RESUME_URL}
                download="Manish_Motirale_Resume.pdf"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#f5f0e6]/15 bg-[#121216]/90 px-3 py-2 font-mono text-xs text-[#f5f0e6] transition hover:border-[#ef4444]"
              >
                <Download className="h-3.5 w-3.5 text-[#ef4444]" />
                Resume
              </a>
            </div>
          </div>

          {/* 30-Second Proof Strip: 4 symmetric single-row high-signal chips */}
          <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-[#f5f0e6]/10 pt-3 sm:grid-cols-4">
            {[
              "Avishkar (SPPU) Winner",
              "Web Dev Intern @ TDA",
              "9.02 CGPA · 0 Backlogs",
              "4 Shipped Apps · 30+ Repos",
            ].map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#ef4444]/30 bg-[#16090b]/80 px-2 py-1.5 text-center font-mono text-[10.5px] sm:text-[11px] text-[#f5f0e6]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef4444]" />
                <span className="truncate">{chip}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          STATION 2: ABOUT (3D PORTRAIT HOLO-MONOLITH + COMPACT LEFT MICRO-CARD)
      ==================================================================== */}
      <section
        id="station-about"
        data-station="about"
        aria-labelledby="s2-heading"
        className="flex min-h-[100dvh] items-end lg:items-center pb-8 pt-20"
      >
        <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-[#f5f0e6]/12 bg-[#07070a]/76 p-5 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ef4444]">
              02 // IDENTITY
            </span>
            <span className="font-mono text-[10px] text-emerald-400">
              ● AVAILABLE
            </span>
          </div>

          <h2
            id="s2-heading"
            className="mt-1.5 font-heading text-xl sm:text-2xl font-bold leading-snug text-[#f5f0e6]"
          >
            9.02 CGPA Engineer Who Ships &amp; Validates End-to-End.
          </h2>

          {/* 3 Ultra-Crisp Signal Lines */}
          <ul className="mt-3.5 space-y-2 text-xs text-[#d4d4d8]">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef4444]" />
              <span>Full SDLC: Requirements &rarr; Code &rarr; QA &rarr; Deploy</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef4444]" />
              <span>C++ DSA &amp; OOP · TypeScript, Next.js, SQL &amp; MongoDB</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef4444]" />
              <span>DYPCOE Akurdi (SPPU) &apos;27 · EN / HI / MR</span>
            </li>
          </ul>

          {/* 5 Compact Stat Selectors synced with the 5 Orbiting 3D Orbs */}
          <div className="mt-4 border-t border-[#f5f0e6]/10 pt-3.5">
            <div className="grid grid-cols-5 gap-1.5">
              {STAT_ORBS.map((stat, idx) => {
                const active = idx === selectedStatIdx;
                return (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => onSelectStatOrb(idx)}
                    className={`rounded-lg border py-1.5 text-center transition cursor-pointer ${
                      active
                        ? "border-[#ef4444] bg-[#dc2626]/25 text-white"
                        : "border-[#f5f0e6]/10 bg-[#121216]/80 text-[#a3a3a3] hover:text-[#f5f0e6]"
                    }`}
                  >
                    <span className="block font-heading text-sm font-bold text-[#ef4444]">
                      {stat.value}
                    </span>
                    <span className="block font-mono text-[9px] truncate px-0.5">
                      {stat.label.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] text-[#fca5a5]">
                {activeStat.detail}
              </p>
              {selectedStatIdx === 1 && (
                <button
                  type="button"
                  onClick={() => onNavigateStation("projects")}
                  className="shrink-0 rounded-md border border-[#ef4444]/50 bg-[#dc2626]/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#f5f0e6] hover:bg-[#dc2626] cursor-pointer"
                >
                  View 4 Projects &rarr;
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          STATION 3: JOURNEY (3D HYPER-RAIL + COMPACT FLOATING MILESTONE DOCK)
      ==================================================================== */}
      <section
        id="station-journey"
        data-station="journey"
        aria-labelledby="s3-heading"
        className="flex min-h-[100dvh] flex-col justify-end pb-7 pt-20"
      >
        <div className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-[#f5f0e6]/12 bg-[#07070a]/76 p-4 sm:p-5 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ef4444]">
                03 // TRAJECTORY
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-[#a3a3a3]">
                <MousePointerClick className="h-3 w-3 text-[#ef4444]" />
                Click any 3D pylon above
              </span>
            </div>

            {/* Compact 01..07 Stepper */}
            <div className="flex flex-wrap gap-1">
              {JOURNEY_MILESTONES.map((m, idx) => {
                const active = m.id === activeMilestone.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMilestone(m.id)}
                    aria-pressed={active}
                    className={`rounded-md border px-2 py-1 font-mono text-[11px] transition cursor-pointer ${
                      active
                        ? "border-[#ef4444] bg-[#dc2626] text-white"
                        : "border-[#f5f0e6]/12 bg-[#121216] text-[#a3a3a3] hover:text-[#f5f0e6]"
                    }`}
                  >
                    0{idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="s3-heading"
                className="font-heading text-lg sm:text-xl font-bold text-[#f5f0e6]"
              >
                {activeMilestone.title}
              </h2>
              <p className="font-mono text-xs text-[#ef4444]">
                {activeMilestone.subtitle} · {activeMilestone.period}
              </p>
            </div>

            {activeMilestone.id === "internship-tda" && (
              <button
                type="button"
                onClick={() => setInternLogOpen((prev) => !prev)}
                className="self-start rounded-lg border border-[#ef4444]/40 bg-[#190a0c] px-2.5 py-1 font-mono text-[11px] text-[#fca5a5] hover:border-[#ef4444] cursor-pointer"
              >
                {internLogOpen ? "Hide QA Log" : "5-Point Work Log"}
              </button>
            )}
          </div>

          <p className="mt-2 text-xs sm:text-sm text-[#d4d4d8]">
            {activeMilestone.summary}
          </p>

          {internLogOpen && activeMilestone.id === "internship-tda" && (
            <ul className="mt-3 space-y-1 border-t border-[#f5f0e6]/10 pt-2.5 text-xs text-[#a3a3a3]">
              {EXPERIENCE[0]?.bullets.map((b) => (
                <li key={b}>• {b}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* ====================================================================
          STATION 4: PROJECTS ("THE ARSENAL" — 85% OPEN 3D TURNTABLE + SLIM BAR)
      ==================================================================== */}
      <section
        id="station-projects"
        data-station="projects"
        aria-labelledby="s4-heading"
        className="flex min-h-[100dvh] flex-col justify-between pb-7 pt-20"
      >
        {/* Minimal floating top pill */}
        <div className="mx-auto flex items-center gap-2 rounded-full border border-[#f5f0e6]/12 bg-[#07070a]/72 px-4 py-1.5 backdrop-blur-md">
          <Hand className="h-3.5 w-3.5 text-[#ef4444]" />
          <h2 id="s4-heading" className="font-mono text-xs text-[#f5f0e6]">
            04 // THE ARSENAL — Drag 3D turntable · Click any 3D screen to zoom in
          </h2>
        </div>

        {/* Minimal bottom switcher dock */}
        <div className="pointer-events-auto mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f5f0e6]/12 bg-[#07070a]/78 px-3.5 py-3 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onRotateProjectRing(-Math.PI / 2)}
              aria-label="Spin 3D turntable left"
              className="rounded-lg border border-[#f5f0e6]/14 bg-[#121216] p-2 text-[#f5f0e6] hover:border-[#ef4444] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 text-[#ef4444]" />
            </button>
            <button
              type="button"
              onClick={() => onRotateProjectRing(Math.PI / 2)}
              aria-label="Spin 3D turntable right"
              className="rounded-lg border border-[#f5f0e6]/14 bg-[#121216] p-2 text-[#f5f0e6] hover:border-[#ef4444] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 text-[#ef4444]" />
            </button>
          </div>

          {/* 4 Featured Project Zoom Triggers */}
          <div className="flex flex-wrap items-center gap-1.5">
            {FEATURED_PROJECTS.map((proj, idx) => (
              <button
                key={proj.slug}
                type="button"
                onClick={() => onSelectProject(proj, idx)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#f5f0e6]/14 bg-[#121216] px-3 py-1.5 font-mono text-xs text-[#f5f0e6] transition hover:border-[#ef4444] hover:bg-[#dc2626]/20 cursor-pointer"
              >
                <span className="text-[10px] text-[#ef4444]">0{idx + 1}</span>
                <span className="font-semibold">{proj.title}</span>
              </button>
            ))}
          </div>

          {/* Secondary GitHub Modal Trigger */}
          <button
            type="button"
            onClick={() => setMoreReposOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#ef4444]/40 bg-[#19090b] px-3 py-1.5 font-mono text-xs text-[#fca5a5] transition hover:border-[#ef4444] hover:text-white cursor-pointer"
          >
            <FolderGit2 className="h-3.5 w-3.5 text-[#ef4444]" />
            +{MORE_ON_GITHUB.length} GitHub
          </button>
        </div>
      </section>

      {/* ====================================================================
          STATION 5: SKILLS (FULL-STAGE 3D CONSTELLATION + SLIM FILTER PILL BAR)
      ==================================================================== */}
      <section
        id="station-skills"
        data-station="skills"
        aria-labelledby="s5-heading"
        className="flex min-h-[100dvh] flex-col justify-between pb-7 pt-20"
      >
        {/* Top Live Telemetry Pill */}
        <div className="mx-auto flex items-center gap-2.5 rounded-full border border-[#ef4444]/35 bg-[#07070a]/78 px-4 py-1.5 font-mono text-xs backdrop-blur-md">
          <RotateCw className="h-3.5 w-3.5 text-[#ef4444]" />
          <h2 id="s5-heading" className="text-[#f5f0e6]">
            {hoveredSkill ? (
              <>
                <span className="text-[#ef4444]">[{hoveredSkill.category}]</span>{" "}
                <span className="font-bold">{hoveredSkill.name}</span>
              </>
            ) : (
              "05 // TECH CONSTELLATION — Drag 3D sphere 360° · Hover any node"
            )}
          </h2>
        </div>

        {/* Compact Category Filter Bar + Accessible List Drawer Trigger */}
        <div className="pointer-events-auto mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f5f0e6]/12 bg-[#07070a]/78 px-4 py-3 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onFilterSkillCategory(null)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                activeSkillCategory === null
                  ? "border-[#ef4444] bg-[#dc2626] text-white"
                  : "border-[#f5f0e6]/12 bg-[#121216] text-[#a3a3a3] hover:text-[#f5f0e6]"
              }`}
            >
              All (28)
            </button>

            {SKILL_GROUPS.map((g) => {
              const active = activeSkillCategory === g.category;
              return (
                <button
                  key={g.category}
                  type="button"
                  onClick={() =>
                    onFilterSkillCategory(active ? null : g.category)
                  }
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                    active
                      ? "border-[#ef4444] bg-[#dc2626] text-white"
                      : "border-[#f5f0e6]/12 bg-[#121216] text-[#a3a3a3] hover:text-[#f5f0e6]"
                  }`}
                >
                  {g.shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setSkillsSheetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#f5f0e6]/16 bg-[#121216] px-3 py-1 font-mono text-xs text-[#f5f0e6] hover:border-[#ef4444] cursor-pointer"
          >
            <List className="h-3.5 w-3.5 text-[#ef4444]" />
            Index View
          </button>
        </div>
      </section>

      {/* ====================================================================
          STATION 6: ACHIEVEMENTS (3D AMPHITHEATER + SINGLE SPOTLIGHT STRIP)
      ==================================================================== */}
      <section
        id="station-achievements"
        data-station="achievements"
        aria-labelledby="s6-heading"
        className="flex min-h-[100dvh] flex-col justify-end pb-7 pt-20"
      >
        <div className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-[#f5f0e6]/12 bg-[#07070a]/78 p-4 sm:p-5 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ef4444]">
              06 // HALL OF PROOF — Click any 3D podium trophy
            </span>
            <span className="font-mono text-[11px] text-[#a3a3a3]">
              {activeAchievement.period}
            </span>
          </div>

          {/* Compact Chip Switcher */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {ACHIEVEMENTS.map((item) => {
              const active = item.id === activeAchievement.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectAchievement(item.id)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition cursor-pointer ${
                    active
                      ? "border-[#ef4444] bg-[#dc2626] text-white"
                      : "border-[#f5f0e6]/12 bg-[#121216] text-[#a3a3a3] hover:text-[#f5f0e6]"
                  }`}
                >
                  {item.highlight}
                </button>
              );
            })}
          </div>

          {/* Single Focused Spotlight Row */}
          <div className="mt-3.5 flex flex-col gap-2 border-t border-[#f5f0e6]/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="s6-heading"
                className="inline-flex items-center gap-2 font-heading text-base sm:text-lg font-bold text-[#f5f0e6]"
              >
                <Award className="h-4 w-4 shrink-0 text-[#ef4444]" />
                {activeAchievement.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#d4d4d8]">
                {activeAchievement.description}
              </p>
            </div>

            {activeAchievement.linkUrl && (
              <a
                href={activeAchievement.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#ef4444]/50 bg-[#19090b] px-3 py-1.5 font-mono text-xs text-[#f5f0e6] hover:bg-[#dc2626]"
              >
                {activeAchievement.linkLabel ?? "Open"}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ====================================================================
          STATION 7: BEYOND THE CODE + 3D BLACK NOTEBOOK + SLEEK COMMS DOCK
      ==================================================================== */}
      <section
        id="station-contact"
        data-station="contact"
        aria-labelledby="s7-heading"
        className="flex min-h-[100dvh] flex-col justify-end pb-7 pt-20"
      >
        <div className="pointer-events-auto mx-auto grid w-full max-w-4xl gap-3.5 lg:grid-cols-12">
          {/* Left Compact Card: 1-at-a-time Memory Carousel + 3D Black Notebook Trigger */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#f5f0e6]/12 bg-[#07070a]/80 p-4 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#ef4444]">
                  {currentMemory.tag}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous memory card"
                    onClick={() =>
                      setMemoryIdx(
                        (prev) =>
                          (prev - 1 + allMemories.length) % allMemories.length
                      )
                    }
                    className="rounded border border-[#f5f0e6]/12 bg-[#121216] p-1 text-[#a3a3a3] hover:text-[#f5f0e6] cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono text-[10px] text-[#a3a3a3] px-1">
                    {(memoryIdx % allMemories.length) + 1}/{allMemories.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next memory card"
                    onClick={() =>
                      setMemoryIdx((prev) => (prev + 1) % allMemories.length)
                    }
                    className="rounded border border-[#f5f0e6]/12 bg-[#121216] p-1 text-[#a3a3a3] hover:text-[#f5f0e6] cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="mt-1.5 font-heading text-base font-bold text-[#f5f0e6]">
                {currentMemory.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#a3a3a3]">
                {currentMemory.caption}
              </p>
            </div>

            {/* Black Debug Notebook Easter Egg Trigger + Revealed Quote */}
            <div className="mt-3.5 border-t border-[#f5f0e6]/10 pt-3">
              <button
                type="button"
                onClick={() => onToggleNotebook(!notebookOpen)}
                aria-expanded={notebookOpen}
                className="flex w-full items-center justify-between rounded-xl border border-[#ef4444]/35 bg-[#120709] px-3 py-2 font-mono text-xs text-[#f5f0e6] transition hover:border-[#ef4444] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 text-[#ef4444]" />
                  <span>
                    {notebookOpen
                      ? "Close Black Debug Note"
                      : "Open 3D Black Debug Note"}
                  </span>
                </span>
                <Sparkles className="h-3.5 w-3.5 text-[#ef4444]" />
              </button>

              {notebookOpen && (
                <p className="mt-2 rounded-lg border border-[#ef4444]/30 bg-[#050507] px-3 py-2 font-heading text-xs font-bold text-[#fca5a5] crimson-glow-text">
                  &ldquo;{NOTEBOOK_EASTER_EGG.quote}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Right Compact Comms Terminal */}
          <div className="lg:col-span-7 rounded-2xl border border-[#ef4444]/30 bg-[#07070a]/84 p-4 sm:p-5 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.88)]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#f5f0e6]/10">
              <h2
                id="s7-heading"
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#f5f0e6]"
              >
                <Terminal className="h-3.5 w-3.5 text-[#ef4444]" />
                07 // DIRECT UPLINK
              </h2>

              {/* 4 One-Click Channel Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={EMAIL_MAILTO}
                  aria-label="Email Manish"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#f5f0e6]/12 bg-[#121216] px-2.5 py-1 font-mono text-[11px] text-[#f5f0e6] hover:border-[#ef4444]"
                >
                  <Mail className="h-3 w-3 text-[#ef4444]" />
                  Email
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#f5f0e6]/12 bg-[#121216] px-2.5 py-1 font-mono text-[11px] text-[#f5f0e6] hover:border-[#ef4444]"
                >
                  <LinkedinIcon className="h-3 w-3 text-[#ef4444]" />
                  LinkedIn
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#f5f0e6]/12 bg-[#121216] px-2.5 py-1 font-mono text-[11px] text-[#f5f0e6] hover:border-[#ef4444]"
                >
                  <GithubIcon className="h-3 w-3 text-[#ef4444]" />
                  GitHub
                </a>
                <a
                  href={LEETCODE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#f5f0e6]/12 bg-[#121216] px-2.5 py-1 font-mono text-[11px] text-[#f5f0e6] hover:border-[#ef4444]"
                >
                  <Code2 className="h-3 w-3 text-[#ef4444]" />
                  LeetCode
                </a>
              </div>
            </div>

            <form
              onSubmit={handleCompactContactSubmit}
              noValidate
              className="mt-3 space-y-2.5"
            >
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  aria-label="Your Name"
                  placeholder="Your Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#f5f0e6]/14 bg-[#0d0d11] px-3 py-2 text-xs text-[#f5f0e6] placeholder-[#a3a3a3]/55 focus:border-[#ef4444]"
                />
                <input
                  type="email"
                  aria-label="Your Email"
                  placeholder="Your Email *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#f5f0e6]/14 bg-[#0d0d11] px-3 py-2 text-xs text-[#f5f0e6] placeholder-[#a3a3a3]/55 focus:border-[#ef4444]"
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <textarea
                  rows={2}
                  data-lenis-prevent
                  aria-label="Your Message"
                  placeholder="Role, internship, or project collaboration message... *"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full resize-none rounded-lg border border-[#f5f0e6]/14 bg-[#0d0d11] px-3 py-2 text-xs text-[#f5f0e6] placeholder-[#a3a3a3]/55 focus:border-[#ef4444]"
                />
                <button
                  type="submit"
                  disabled={formStatus === "submitting"}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#dc2626] px-4 py-2 font-mono text-xs font-semibold text-white shadow-[0_0_20px_rgba(220,38,38,0.4)] transition hover:bg-[#b91c1c] disabled:opacity-60 cursor-pointer"
                >
                  {formStatus === "submitting" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Send
                </button>
              </div>

              {formStatus === "success" && (
                <p
                  role="status"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  {formMsg}
                </p>
              )}
              {formStatus === "error" && (
                <p
                  role="alert"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#fca5a5]"
                >
                  <AlertCircle className="h-3.5 w-3.5 text-[#ef4444]" />
                  {formMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* ====================================================================
          ON-DEMAND MODAL 1: "+12 MORE ON GITHUB" (Keeps 3D Stage Clean!)
      ==================================================================== */}
      {moreReposOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More repositories on GitHub"
          data-lenis-prevent
          onClick={() => setMoreReposOpen(false)}
          className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border border-[#ef4444]/35 bg-[#09090d] p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#f5f0e6]/10 pb-3.5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#ef4444]">
                  VERIFIED PUBLIC REPOSITORIES
                </p>
                <h3 className="font-heading text-xl font-bold text-[#f5f0e6]">
                  More Built by Manish on GitHub
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMoreReposOpen(false)}
                className="rounded-lg border border-[#f5f0e6]/15 bg-[#141418] p-2 text-[#f5f0e6] hover:border-[#ef4444] cursor-pointer"
              >
                <X className="h-4 w-4 text-[#ef4444]" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MORE_ON_GITHUB.map((repo) => (
                <div
                  key={repo.name}
                  className="flex flex-col justify-between rounded-xl border border-[#f5f0e6]/10 bg-[#121216] p-3.5"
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
                      <span className="rounded bg-[#07070a] px-2 py-0.5 font-mono text-[10px] text-[#a3a3a3]">
                        {repo.language}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#a3a3a3]">
                      {repo.description}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-3 font-mono text-[11px]">
                    <a
                      href={repo.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#f5f0e6] hover:text-[#ef4444]"
                    >
                      GitHub &rarr;
                    </a>
                    {repo.liveUrl && (
                      <a
                        href={repo.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#fca5a5] hover:text-[#ef4444]"
                      >
                        Live Demo &rarr;
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          ON-DEMAND MODAL 2: ACCESSIBLE READABLE SKILLS INDEX
      ==================================================================== */}
      {skillsSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full Technical Skills Index"
          data-lenis-prevent
          onClick={() => setSkillsSheetOpen(false)}
          className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border border-[#ef4444]/35 bg-[#09090d] p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#f5f0e6]/10 pb-3.5">
              <h3 className="font-heading text-xl font-bold text-[#f5f0e6]">
                Complete Technical Capability Index (28 Skills)
              </h3>
              <button
                type="button"
                onClick={() => setSkillsSheetOpen(false)}
                className="rounded-lg border border-[#f5f0e6]/15 bg-[#141418] p-2 text-[#f5f0e6] hover:border-[#ef4444] cursor-pointer"
              >
                <X className="h-4 w-4 text-[#ef4444]" />
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {SKILL_GROUPS.map((g) => (
                <div
                  key={g.category}
                  className="rounded-xl border border-[#f5f0e6]/10 bg-[#121216] p-3.5"
                >
                  <p className="font-mono text-xs font-semibold text-[#ef4444]">
                    {g.category}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {g.items.map((item) => (
                      <span
                        key={item}
                        className="rounded border border-[#f5f0e6]/12 bg-[#07070a] px-2 py-0.5 font-mono text-xs text-[#f5f0e6]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
