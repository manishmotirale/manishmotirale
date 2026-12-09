"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { CommandEnvironment } from "./CommandEnvironment";
import { CodeParticles } from "./CodeParticles";
import { CameraRig } from "./CameraRig";
import { HeroStation3D } from "./stations/HeroStation3D";
import { AboutStation3D } from "./stations/AboutStation3D";
import { JourneyStation3D } from "./stations/JourneyStation3D";
import { ProjectsStation3D } from "./stations/ProjectsStation3D";
import { SkillsStation3D } from "./stations/SkillsStation3D";
import { AchievementsStation3D } from "./stations/AchievementsStation3D";
import { ContactStation3D } from "./stations/ContactStation3D";
import type { CommandSceneCallbacks, SceneTelemetry } from "./sceneTypes";

interface CommandCenterCanvasProps extends CommandSceneCallbacks {
  telemetryRef: React.MutableRefObject<SceneTelemetry>;
  portraitPath: string;
  selectedStatIdx: number;
  selectedMilestoneId: string;
  focusedProjectIndex: number | null;
  activeSkillCategory: string | null;
  selectedAchievementId: string;
  isMobile: boolean;
  reducedMotion: boolean;
}

function FirstFrameSignal({ onReady }: { onReady: () => void }) {
  const signaled = React.useRef(false);
  useFrame(() => {
    if (!signaled.current) {
      signaled.current = true;
      onReady();
    }
  });
  return null;
}

export default function CommandCenterCanvas({
  telemetryRef,
  portraitPath,
  selectedStatIdx,
  selectedMilestoneId,
  focusedProjectIndex,
  activeSkillCategory,
  selectedAchievementId,
  isMobile,
  reducedMotion,
  onSelectMilestone,
  onSelectProject,
  onHoverSkill,
  onSelectAchievement,
  onToggleNotebook,
  onSelectStatOrb,
  onSceneReady,
}: CommandCenterCanvasProps) {
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const handleVisibility = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-10 h-full w-full bg-[#040406]"
    >
      <Canvas
        dpr={[1, 2]}
        frameloop={tabVisible ? "always" : "never"}
        camera={{
          fov: isMobile ? 56 : 46,
          near: 0.1,
          far: 105,
          position: [0, 1.4, 9.5],
        }}
        gl={{
          antialias: !isMobile,
          powerPreference: "high-performance",
          alpha: false,
          stencil: false,
        }}
      >
        <Suspense fallback={null}>
          <FirstFrameSignal onReady={onSceneReady} />
          <CommandEnvironment isMobile={isMobile} />
          <CodeParticles isMobile={isMobile} />
          <CameraRig
            telemetryRef={telemetryRef}
            reducedMotion={reducedMotion}
          />

          {/* 7 Redesigned Sculptural 3D Stations */}
          <HeroStation3D isMobile={isMobile} />
          <AboutStation3D
            portraitPath={portraitPath}
            selectedStatIdx={selectedStatIdx}
            onSelectStatOrb={onSelectStatOrb}
            isMobile={isMobile}
          />
          <JourneyStation3D
            selectedMilestoneId={selectedMilestoneId}
            onSelectMilestone={onSelectMilestone}
            isMobile={isMobile}
          />
          <ProjectsStation3D
            telemetryRef={telemetryRef}
            focusedProjectIndex={focusedProjectIndex}
            onSelectProject={onSelectProject}
            isMobile={isMobile}
          />
          <SkillsStation3D
            activeSkillCategory={activeSkillCategory}
            onHoverSkill={onHoverSkill}
            isMobile={isMobile}
          />
          <AchievementsStation3D
            telemetryRef={telemetryRef}
            selectedAchievementId={selectedAchievementId}
            onSelectAchievement={onSelectAchievement}
            isMobile={isMobile}
          />
          <ContactStation3D
            telemetryRef={telemetryRef}
            onToggleNotebook={onToggleNotebook}
            isMobile={isMobile}
          />

          {!reducedMotion && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                intensity={isMobile ? 0.34 : 0.52}
                luminanceThreshold={0.78}
                luminanceSmoothing={0.24}
              />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
