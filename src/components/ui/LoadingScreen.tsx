"use client";

import React, { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { FileText } from "lucide-react";

interface LoadingScreenProps {
  sceneReady: boolean;
  onSwitchToQuickView: () => void;
}

export function LoadingScreen({
  sceneReady,
  onSwitchToQuickView,
}: LoadingScreenProps) {
  const { active, progress, loaded, total } = useProgress();
  const [syntheticBoot, setSyntheticBoot] = useState(18);
  const [dismissed, setDismissed] = useState(false);

  // Procedural 3D geometries have 0 external GLTF downloads, so combine real
  // drei asset progress with scene readiness for an honest, responsive progress bar.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSyntheticBoot((prev) => {
        if (sceneReady) return 100;
        return Math.min(92, prev + 14);
      });
    }, 90);
    return () => window.clearInterval(timer);
  }, [sceneReady]);

  const computedProgress =
    total > 0
      ? Math.round(Math.max(progress, sceneReady ? 100 : 15))
      : sceneReady
        ? 100
        : syntheticBoot;

  const isDone = sceneReady && !active && computedProgress >= 100;

  useEffect(() => {
    if (!isDone) return;
    const timeout = window.setTimeout(() => setDismissed(true), 360);
    return () => window.clearTimeout(timeout);
  }, [isDone]);

  if (dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading 3D Command Center"
      className={`fixed inset-0 z-[65] flex flex-col items-center justify-center bg-[#050505] px-6 transition-opacity duration-300 ${
        isDone ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="w-full max-w-md space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ef4444]/60 bg-gradient-to-br from-[#dc2626] to-[#7f1d1d] font-heading text-2xl font-bold text-white shadow-[0_0_32px_rgba(220,38,38,0.5)]">
          M
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#ef4444]">
            ARCHITECT&apos;S COMMAND CENTER
          </p>
          <p className="mt-1 font-heading text-lg font-semibold text-[#f5f0e6]">
            Synthesizing Procedural 3D World...
          </p>
        </div>

        <div className="space-y-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#141414] border border-[#f5f0e6]/10">
            <div
              className="h-full bg-gradient-to-r from-[#7f1d1d] via-[#dc2626] to-[#ef4444] transition-all duration-150"
              style={{ width: `${computedProgress}%` }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] text-[#a3a3a3]">
            <span>
              {total > 0
                ? `Assets ${loaded}/${total}`
                : "Shaders · Instanced Particles · 7 Stations"}
            </span>
            <span className="text-[#f5f0e6]">{computedProgress}%</span>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onSwitchToQuickView}
            className="inline-flex items-center gap-2 rounded-lg border border-[#f5f0e6]/15 bg-[#141414] px-3.5 py-2 font-mono text-xs text-[#a3a3a3] transition hover:border-[#ef4444]/60 hover:text-[#f5f0e6] cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 text-[#ef4444]" />
            In a rush? Open Recruiter Quick View instantly
          </button>
        </div>
      </div>
    </div>
  );
}
