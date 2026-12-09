"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import {
  ACHIEVEMENTS,
  FEATURED_PROJECTS,
  JOURNEY_MILESTONES,
  PROFILE,
  STATIONS,
  type FeaturedProject,
  type StationId,
} from "@/data/portfolio";
import {
  detectDeviceCapabilities,
  persistViewMode,
  resolveInitialViewMode,
  type DeviceCapabilities,
  type ViewMode,
} from "@/lib/capabilities";
import type {
  HoveredSkillInfo,
  SceneTelemetry,
} from "@/components/scenes/sceneTypes";
import { TopCommandBar } from "@/components/ui/TopCommandBar";
import { SideStationNav } from "@/components/ui/SideStationNav";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { ProjectDetailDrawer } from "@/components/ui/ProjectDetailDrawer";
import { ThreeDStationSections } from "@/components/sections/ThreeDStationSections";
import { QuickViewPage } from "@/components/sections/QuickViewPage";

const CommandCenterCanvas = dynamic(
  () => import("@/components/scenes/CommandCenterCanvas"),
  { ssr: false }
);

const SERVER_CAPS: DeviceCapabilities = {
  webglSupported: true,
  reducedMotion: false,
  lowPower: false,
  isMobile: false,
};

interface PortfolioExperienceProps {
  hasCutoutPortrait: boolean;
  availableScreenshots: Record<string, boolean>;
}

export function PortfolioExperience({
  hasCutoutPortrait,
  availableScreenshots,
}: PortfolioExperienceProps) {
  const [hydrated, setHydrated] = useState(false);
  const [caps, setCaps] = useState<DeviceCapabilities>(SERVER_CAPS);

  // Explicit user override when toggling 3D <-> Quick View; null = follow auto-detected preference
  const [userModeOverride, setUserModeOverride] = useState<ViewMode | null>(
    null
  );
  const [sceneReady, setSceneReady] = useState(false);

  // Defer capability switch to the first post-hydration animation frame so SSR
  // and client hydration match 100% identically with zero hydration mismatch.
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setCaps(detectDeviceCapabilities());
      setHydrated(true);
    });

    const mqlMobile = window.matchMedia("(max-width: 768px)");
    const mqlReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMediaChange = () => {
      setCaps(detectDeviceCapabilities());
    };

    mqlMobile.addEventListener("change", onMediaChange);
    mqlReduced.addEventListener("change", onMediaChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      mqlMobile.removeEventListener("change", onMediaChange);
      mqlReduced.removeEventListener("change", onMediaChange);
    };
  }, []);

  // 3D Experience is the default everywhere (including the server render) so there is
  // never a Quick View flash. Quick View only appears when explicitly chosen or WebGL is missing.
  const mode: ViewMode = !hydrated
    ? "3d"
    : userModeOverride
      ? caps.webglSupported
        ? userModeOverride
        : "quick"
      : resolveInitialViewMode(caps);

  const [activeStation, setActiveStation] = useState<StationId>("hero");
  const [scrollProgress, setScrollProgress] = useState(0);

  const [selectedStatIdx, setSelectedStatIdx] = useState(0);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(
    JOURNEY_MILESTONES[5]?.id ?? "internship-tda"
  );
  const [activeProject, setActiveProject] = useState<FeaturedProject | null>(
    null
  );
  const [focusedProjectIdx, setFocusedProjectIdx] = useState<number | null>(
    null
  );
  const [hoveredSkill, setHoveredSkill] = useState<HoveredSkillInfo | null>(
    null
  );
  const [activeSkillCategory, setActiveSkillCategory] = useState<string | null>(
    null
  );
  const [selectedAchievementId, setSelectedAchievementId] = useState<string>(
    ACHIEVEMENTS[0]?.id ?? "avishkar"
  );
  const [notebookOpen, setNotebookOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);

  const telemetryRef = useRef<SceneTelemetry>({
    scrollProgress: 0,
    activeStationIndex: 0,
    focusedProjectIndex: null,
    focusedProjectTarget: null,
    projectRingAngle: 0,
    selectedMilestoneId: JOURNEY_MILESTONES[5]?.id ?? "internship-tda",
    activeSkillCategory: null,
    selectedAchievementId: ACHIEVEMENTS[0]?.id ?? "avishkar",
    notebookOpen: false,
  });

  // Initialize Lenis smooth scroll when not in reduced-motion mode
  useEffect(() => {
    if (!hydrated || caps.reducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
      allowNestedScroll: true,
      prevent: (node) => node.hasAttribute("data-lenis-prevent"),
    });
    lenisRef.current = lenis;

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [hydrated, caps.reducedMotion, mode]);

  // Piecewise station-aligned scroll progress calculation so 3D camera waypoints
  // align accurately with every station DOM section on all viewport heights.
  useEffect(() => {
    if (!hydrated) return;

    const computeScrollTelemetry = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const rawProgress = Math.min(
        1,
        Math.max(0, window.scrollY / maxScroll)
      );
      setScrollProgress(rawProgress);

      const anchors: number[] = [];
      for (const s of STATIONS) {
        const el = document.getElementById(`station-${s.id}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          const absTop = rect.top + window.scrollY;
          const targetScroll = Math.max(0, Math.min(maxScroll, absTop));
          anchors.push(targetScroll);
        }
      }

      if (anchors.length === STATIONS.length) {
        const y = window.scrollY;
        let mapped = 0;

        if (y <= anchors[0]!) {
          mapped = 0;
        } else if (y >= anchors[anchors.length - 1]!) {
          mapped = 1;
        } else {
          for (let i = 0; i < anchors.length - 1; i++) {
            const start = anchors[i]!;
            const end = anchors[i + 1]!;
            if (y >= start && y <= end) {
              const segSpan = Math.max(1, end - start);
              const localT = (y - start) / segSpan;
              mapped = (i + localT) / (STATIONS.length - 1);
              break;
            }
          }
        }

        telemetryRef.current.scrollProgress = mapped;
        const nearestIdx = Math.min(
          STATIONS.length - 1,
          Math.max(0, Math.round(mapped * (STATIONS.length - 1)))
        );
        telemetryRef.current.activeStationIndex = nearestIdx;
        const stationObj = STATIONS[nearestIdx];
        if (stationObj) {
          setActiveStation((prev) =>
            prev === stationObj.id ? prev : stationObj.id
          );
        }
      } else {
        telemetryRef.current.scrollProgress = rawProgress;
      }
    };

    computeScrollTelemetry();
    window.addEventListener("scroll", computeScrollTelemetry, {
      passive: true,
    });
    window.addEventListener("resize", computeScrollTelemetry);
    return () => {
      window.removeEventListener("scroll", computeScrollTelemetry);
      window.removeEventListener("resize", computeScrollTelemetry);
    };
  }, [hydrated, mode]);

  const handleModeChange = useCallback(
    (next: ViewMode) => {
      if (next === "3d" && !caps.webglSupported) return;
      if (next === "3d") {
        setSceneReady(false);
      }
      setActiveProject(null);
      setFocusedProjectIdx(null);
      telemetryRef.current.focusedProjectIndex = null;
      telemetryRef.current.focusedProjectTarget = null;
      persistViewMode(next);
      setUserModeOverride(next);
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [caps.webglSupported]
  );

  const handleNavigateStation = useCallback(
    (id: StationId) => {
      const el = document.getElementById(`station-${id}`);
      if (!el) return;

      if (lenisRef.current && !caps.reducedMotion) {
        lenisRef.current.scrollTo(el, { offset: 0, duration: 1.1 });
      } else {
        el.scrollIntoView({
          behavior: caps.reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [caps.reducedMotion]
  );

  // Keyboard navigation: keys 1–7 jump directly to stations; PageUp/PageDown step stations
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeProject) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (
        e.key >= "1" &&
        e.key <= "7" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        const idx = Number(e.key) - 1;
        const st = STATIONS[idx];
        if (st) {
          e.preventDefault();
          handleNavigateStation(st.id);
        }
        return;
      }

      if (mode === "3d" && (e.key === "PageDown" || e.key === "PageUp")) {
        const curIdx = STATIONS.findIndex((s) => s.id === activeStation);
        const nextIdx =
          e.key === "PageDown"
            ? Math.min(STATIONS.length - 1, curIdx + 1)
            : Math.max(0, curIdx - 1);
        const nextSt = STATIONS[nextIdx];
        if (nextSt && nextIdx !== curIdx) {
          e.preventDefault();
          handleNavigateStation(nextSt.id);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject, activeStation, handleNavigateStation, mode]);

  const handleSelectMilestone = useCallback((id: string) => {
    telemetryRef.current.selectedMilestoneId = id;
    setSelectedMilestoneId(id);
  }, []);

  const handleSelectProject = useCallback(
    (project: FeaturedProject, index?: number) => {
      const idx =
        typeof index === "number"
          ? index
          : FEATURED_PROJECTS.findIndex((p) => p.slug === project.slug);

      if (mode === "3d" && idx >= 0) {
        const theta = (idx / FEATURED_PROJECTS.length) * Math.PI * 2;
        gsap.to(telemetryRef.current, {
          projectRingAngle: -theta,
          duration: caps.reducedMotion ? 0.05 : 0.75,
          ease: "power3.out",
        });
        telemetryRef.current.focusedProjectIndex = idx;
        setFocusedProjectIdx(idx);
      }
      setActiveProject(project);
    },
    [mode, caps.reducedMotion]
  );

  const handleCloseProjectDrawer = useCallback(() => {
    telemetryRef.current.focusedProjectIndex = null;
    telemetryRef.current.focusedProjectTarget = null;
    setFocusedProjectIdx(null);
    setActiveProject(null);
  }, []);

  const handleSwitchDrawerSlug = useCallback(
    (slug: FeaturedProject["slug"]) => {
      const idx = FEATURED_PROJECTS.findIndex((p) => p.slug === slug);
      const proj = FEATURED_PROJECTS[idx];
      if (proj) {
        handleSelectProject(proj, idx);
      }
    },
    [handleSelectProject]
  );

  const handleRotateProjectRing = useCallback(
    (delta: number) => {
      gsap.to(telemetryRef.current, {
        projectRingAngle: telemetryRef.current.projectRingAngle + delta,
        duration: caps.reducedMotion ? 0.05 : 0.65,
        ease: "power2.out",
      });
    },
    [caps.reducedMotion]
  );

  const handleFilterSkillCategory = useCallback((category: string | null) => {
    telemetryRef.current.activeSkillCategory = category;
    setActiveSkillCategory(category);
  }, []);

  const handleSelectAchievement = useCallback((id: string) => {
    telemetryRef.current.selectedAchievementId = id;
    setSelectedAchievementId(id);
  }, []);

  const handleToggleNotebook = useCallback((explicit?: boolean) => {
    setNotebookOpen((prev) => {
      const next = typeof explicit === "boolean" ? explicit : !prev;
      telemetryRef.current.notebookOpen = next;
      return next;
    });
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const show3DSections = mode === "3d";
  const show3D = hydrated && mode === "3d" && caps.webglSupported;

  return (
    <div className="relative min-h-screen bg-[#050505] text-[#f5f0e6]">
      <CustomCursor />

      <TopCommandBar
        mode={show3DSections ? "3d" : "quick"}
        onModeChange={handleModeChange}
        webglSupported={caps.webglSupported}
        activeStation={activeStation}
        onNavigateStation={handleNavigateStation}
        scrollProgress={scrollProgress}
      />

      {show3D && (
        <>
          <LoadingScreen
            sceneReady={sceneReady}
            onSwitchToQuickView={() => handleModeChange("quick")}
          />
          <SideStationNav
            activeStation={activeStation}
            onNavigateStation={handleNavigateStation}
          />
          <Suspense fallback={null}>
            <CommandCenterCanvas
              telemetryRef={telemetryRef}
              portraitPath={
                hasCutoutPortrait
                  ? PROFILE.portrait.cutoutPath
                  : PROFILE.portrait.jpgPath
              }
              selectedStatIdx={selectedStatIdx}
              selectedMilestoneId={selectedMilestoneId}
              focusedProjectIndex={focusedProjectIdx}
              activeSkillCategory={activeSkillCategory}
              selectedAchievementId={selectedAchievementId}
              isMobile={caps.isMobile}
              reducedMotion={caps.reducedMotion}
              onSelectMilestone={handleSelectMilestone}
              onSelectProject={handleSelectProject}
              onHoverSkill={setHoveredSkill}
              onSelectAchievement={handleSelectAchievement}
              onToggleNotebook={() => handleToggleNotebook()}
              onSelectStatOrb={setSelectedStatIdx}
              onSceneReady={handleSceneReady}
            />
          </Suspense>
        </>
      )}

      <main id="main-content">
        {show3DSections ? (
          <ThreeDStationSections
            reducedMotion={caps.reducedMotion}
            onSwitchToQuickView={() => handleModeChange("quick")}
            onNavigateStation={handleNavigateStation}
            selectedStatIdx={selectedStatIdx}
            onSelectStatOrb={setSelectedStatIdx}
            selectedMilestoneId={selectedMilestoneId}
            onSelectMilestone={handleSelectMilestone}
            onSelectProject={handleSelectProject}
            onRotateProjectRing={handleRotateProjectRing}
            hoveredSkill={hoveredSkill}
            activeSkillCategory={activeSkillCategory}
            onFilterSkillCategory={handleFilterSkillCategory}
            selectedAchievementId={selectedAchievementId}
            onSelectAchievement={handleSelectAchievement}
            notebookOpen={notebookOpen}
            onToggleNotebook={handleToggleNotebook}
          />
        ) : (
          <QuickViewPage
            webglSupported={caps.webglSupported}
            onLaunch3D={() => handleModeChange("3d")}
            onOpenProject={(proj) => handleSelectProject(proj)}
            hasCutoutPortrait={hasCutoutPortrait}
            availableScreenshots={availableScreenshots}
          />
        )}
      </main>

      <ProjectDetailDrawer
        project={activeProject}
        onClose={handleCloseProjectDrawer}
        onSelectSlug={handleSwitchDrawerSlug}
        allProjects={FEATURED_PROJECTS}
        availableScreenshots={availableScreenshots}
      />
    </div>
  );
}
