import type { FeaturedProject } from "@/data/portfolio";

export interface HoveredSkillInfo {
  name: string;
  category: string;
  color: string;
}

export interface SceneTelemetry {
  /** Normalized scroll progress across the 7 stations (0..1) */
  scrollProgress: number;
  /** Active station index (0..6) */
  activeStationIndex: number;
  /** Currently zoomed project index in Station 4, or null */
  focusedProjectIndex: number | null;
  /** World position of focused 3D project card when zoomed in */
  focusedProjectTarget: [number, number, number] | null;
  /** Carousel rotation offset in radians (draggable in Station 4) */
  projectRingAngle: number;
  /** Selected milestone ID in Station 3 */
  selectedMilestoneId: string;
  /** Highlighted skill category filter in Station 5, or null for all */
  activeSkillCategory: string | null;
  /** Selected achievement ID in Station 6 */
  selectedAchievementId: string;
  /** Whether the 3D floating black Debug Notebook in Station 7 is open */
  notebookOpen: boolean;
}

export interface CommandSceneCallbacks {
  onSelectMilestone: (milestoneId: string) => void;
  onSelectProject: (project: FeaturedProject, index: number) => void;
  onHoverSkill: (skill: HoveredSkillInfo | null) => void;
  onSelectAchievement: (achievementId: string) => void;
  onToggleNotebook: () => void;
  onSelectStatOrb: (index: number) => void;
  onSceneReady: () => void;
}
