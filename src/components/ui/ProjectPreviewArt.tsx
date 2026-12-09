"use client";

import React, { useState } from "react";
import type { FeaturedProject } from "@/data/portfolio";

interface ProjectPreviewArtProps {
  project: FeaturedProject;
  hasCustomScreenshot?: boolean;
  className?: string;
}

export function ProjectPreviewArt({
  project,
  hasCustomScreenshot = false,
  className = "",
}: ProjectPreviewArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const imageSrc = hasCustomScreenshot
    ? project.screenshot
    : project.readmePreview;

  return (
    <div
      className={`relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#f5f0e6]/10 bg-[#09090b] ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 18% 20%, ${project.accentFrom}2e, transparent 60%), radial-gradient(circle at 85% 80%, ${project.accentTo}44, transparent 62%)`,
      }}
    >
      {/* Top browser/HUD chrome bar */}
      <div className="flex items-center justify-between border-b border-[#f5f0e6]/10 bg-[#050505]/85 px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#ef4444]/80" />
          <span className="h-2 w-2 rounded-full bg-[#f5f0e6]/25" />
          <span className="h-2 w-2 rounded-full bg-[#f5f0e6]/15" />
          <span className="ml-2 font-mono text-[10px] text-[#a3a3a3]">
            {project.slug}.module
          </span>
        </div>
        {project.badge && (
          <span className="rounded border border-[#ef4444]/40 bg-[#7f1d1d]/35 px-2 py-0.5 font-mono text-[10px] font-medium text-[#fca5a5]">
            {project.badge}
          </span>
        )}
      </div>

      {/* Content area */}
      <div className="relative flex h-[calc(100%-29px)] w-full items-center justify-center overflow-hidden p-3">
        {imageSrc && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt={`${project.title} — ${project.subtitle} preview`}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className={`h-full w-full rounded-lg ${
              hasCustomScreenshot
                ? "object-cover object-top"
                : "object-contain p-1"
            }`}
          />
        ) : (
          /* Tasteful procedural Obsidian & Crimson UI card when no PNG/SVG screenshot exists (e.g. AlgoArena) */
          <div className="flex h-full w-full flex-col justify-between rounded-lg border border-[#ef4444]/25 bg-[#0c0c0f]/90 p-3.5 font-mono text-xs">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#ef4444]">
                {"// "}
                {project.title.toUpperCase()} SANDBOX
              </span>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300 border border-emerald-500/30">
                JUDGE: READY
              </span>
            </div>
            <div className="space-y-1 text-[11px] leading-relaxed text-[#d4d4d8]">
              <p>
                <span className="text-[#ef4444]">int</span>{" "}
                <span className="text-[#f5f0e6]">solveArena</span>(vector&lt;int&gt;&amp; nums) &#123;
              </p>
              <p className="pl-3 text-[#a3a3a3]">
                {"// Monaco Editor + Automated Multi-Language Judge"}
              </p>
              <p className="pl-3">
                <span className="text-[#ef4444]">return</span> validateEdgeCases(nums);
              </p>
              <p>&#125;</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f5f0e6]/10 pt-2 text-[10px] text-[#a3a3a3]">
              <span>EDGE-CASE VERIFICATION // MONACO + MULTI-LANG JUDGE</span>
              <span className="text-[#fca5a5]">{project.tech.slice(0, 3).join(" · ")}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
