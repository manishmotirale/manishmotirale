import fs from "node:fs";
import path from "node:path";
import { FEATURED_PROJECTS, PROFILE } from "@/data/portfolio";
import { PortfolioExperience } from "@/components/PortfolioExperience";

export default function HomePage() {
  const publicDir = path.join(process.cwd(), "public");

  // Detect optional cutout hologram portrait on the server so no client 404 console error occurs
  const cutoutDiskPath = path.join(
    publicDir,
    PROFILE.portrait.cutoutPath.replace(/^\//, "")
  );
  const hasCutoutPortrait = fs.existsSync(cutoutDiskPath);

  // Detect any drop-in PNG screenshots at /public/projects/<slug>.png
  const availableScreenshots: Record<string, boolean> = {};
  for (const project of FEATURED_PROJECTS) {
    const shotPath = path.join(
      publicDir,
      project.screenshot.replace(/^\//, "")
    );
    availableScreenshots[project.slug] = fs.existsSync(shotPath);
  }

  return (
    <PortfolioExperience
      hasCutoutPortrait={hasCutoutPortrait}
      availableScreenshots={availableScreenshots}
    />
  );
}
