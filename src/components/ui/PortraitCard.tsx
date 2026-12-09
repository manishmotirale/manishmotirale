"use client";

import React, { useRef, useState } from "react";
import { PROFILE } from "@/data/portfolio";

interface PortraitCardProps {
  hasCutoutPortrait?: boolean;
  compact?: boolean;
}

export function PortraitCard({
  hasCutoutPortrait = false,
  compact = false,
}: PortraitCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30 });
  const [imgError, setImgError] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 18;
    const rx = (0.5 - py) * 16;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 30 });
  };

  const src = hasCutoutPortrait
    ? PROFILE.portrait.cutoutPath
    : PROFILE.portrait.jpgPath;

  return (
    <div
      className="[perspective:1100px] w-full max-w-[300px] mx-auto select-none"
      data-cursor="interactive"
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition:
            tilt.rx === 0 && tilt.ry === 0
              ? "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "transform 70ms linear",
          transformStyle: "preserve-3d",
        }}
        className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#ef4444]/45 bg-[#0e0e10] shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_28px_rgba(220,38,38,0.22)] ${
          compact ? "max-w-[240px]" : ""
        }`}
      >
        {/* Holographic backplane grid (especially rich when cutout PNG is present) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 22%, rgba(220,38,38,0.34), transparent 65%), linear-gradient(rgba(245,240,230,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(245,240,230,0.05) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 22px 22px, 22px 22px",
          }}
        />

        {/* Portrait image: head-and-shoulders ~4:5, object-top, never stretched */}
        {!imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={PROFILE.portrait.alt}
            loading="eager"
            decoding="async"
            onError={() => setImgError(true)}
            style={
              hasCutoutPortrait
                ? {
                    transform: `translate3d(${(tilt.ry * 0.45).toFixed(1)}px, ${(-tilt.rx * 0.45).toFixed(1)}px, 26px)`,
                  }
                : undefined
            }
            className={`relative z-10 h-full w-full object-cover object-top ${
              hasCutoutPortrait
                ? "drop-shadow-[0_0_18px_rgba(239,68,68,0.45)]"
                : "brightness-[0.94] contrast-[1.05] saturate-[0.92]"
            }`}
          />
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#17090a] to-[#08080a] p-6 text-center">
            <span className="font-heading text-5xl font-bold text-[#ef4444]">
              MM
            </span>
            <span className="mt-2 font-mono text-xs text-[#a3a3a3]">
              {PROFILE.fullName}
            </span>
          </div>
        )}

        {/* Dark obsidian blend vignette + thin crimson rim light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "radial-gradient(ellipse at 50% 34%, transparent 44%, rgba(5,5,5,0.62) 82%, rgba(5,5,5,0.95) 100%), linear-gradient(to top, #050505 0%, rgba(5,5,5,0.55) 22%, transparent 52%)",
            boxShadow:
              "inset 0 0 0 1px rgba(239, 68, 68, 0.36), inset 0 0 26px rgba(220, 38, 38, 0.24)",
          }}
        />

        {/* Dynamic cursor specular glare */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-50 mix-blend-screen"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(239,68,68,0.25), transparent 54%)`,
          }}
        />

        {/* Subtle scanline & HUD corner brackets */}
        <div
          aria-hidden="true"
          className="scanline-overlay pointer-events-none absolute inset-0 z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 z-30 h-3.5 w-3.5 border-l-2 border-t-2 border-[#ef4444]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-3 z-30 h-3.5 w-3.5 border-r-2 border-t-2 border-[#ef4444]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 z-30 h-3.5 w-3.5 border-b-2 border-l-2 border-[#ef4444]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 z-30 h-3.5 w-3.5 border-b-2 border-r-2 border-[#ef4444]"
        />

        {/* Bottom holographic identity strip */}
        <div className="absolute inset-x-3 bottom-3 z-30 flex items-center justify-between rounded-lg border border-[#f5f0e6]/10 bg-[#050505]/80 px-3 py-2 backdrop-blur-md">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ef4444]">
              ID // SPPU-CE-2027
            </p>
            <p className="font-heading text-xs font-semibold text-[#f5f0e6]">
              Manish A. Motirale
            </p>
          </div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300"
            title="Available for full-stack roles & internships"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            OPEN
          </span>
        </div>
      </div>
    </div>
  );
}
