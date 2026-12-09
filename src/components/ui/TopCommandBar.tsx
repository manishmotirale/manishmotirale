"use client";

import React, { useEffect, useState } from "react";
import { Box, Download, FileText, Menu, X } from "lucide-react";
import { RESUME_URL, STATIONS, type StationId } from "@/data/portfolio";
import type { ViewMode } from "@/lib/capabilities";

interface TopCommandBarProps {
  mode: ViewMode;
  onModeChange: (next: ViewMode) => void;
  webglSupported: boolean;
  activeStation: StationId;
  onNavigateStation: (id: StationId) => void;
  scrollProgress: number; // 0..1
}

export function TopCommandBar({
  mode,
  onModeChange,
  webglSupported,
  activeStation,
  onNavigateStation,
  scrollProgress,
}: TopCommandBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1280px)");
    const onResize = () => {
      if (mql.matches) setMobileMenuOpen(false);
    };
    mql.addEventListener("change", onResize);
    return () => mql.removeEventListener("change", onResize);
  }, []);

  const currentMeta =
    STATIONS.find((s) => s.id === activeStation) ?? STATIONS[0]!;

  const handleNavClick = (id: StationId) => {
    setMobileMenuOpen(false);
    onNavigateStation(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#f5f0e6]/10 bg-[#050505]/82 backdrop-blur-xl">
      {/* Skip link for keyboard & screen reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-[#dc2626] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-[#141414] overflow-hidden"
      >
        <div
          className="h-full bg-gradient-to-r from-[#7f1d1d] via-[#dc2626] to-[#ef4444] shadow-[0_0_12px_#ef4444] transition-[width] duration-75"
          style={{
            width: `${Math.min(100, Math.max(0, scrollProgress * 100)).toFixed(1)}%`,
          }}
        />
      </div>

      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand Monogram + Station Telemetry */}
        <button
          type="button"
          onClick={() => handleNavClick("hero")}
          className="group flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          aria-label="Go to top — Manish Motirale Portfolio"
        >
          <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[#ef4444]/60 bg-gradient-to-br from-[#dc2626] to-[#7f1d1d] font-heading text-sm sm:text-base font-bold text-white shadow-[0_0_18px_rgba(220,38,38,0.4)] transition group-hover:scale-105">
            M
          </span>
          <span className="hidden xs:block sm:block">
            <span className="block font-heading text-xs sm:text-sm font-bold tracking-wider text-[#f5f0e6]">
              MANISH MOTIRALE
            </span>
            <span className="block font-mono text-[10px] text-[#a3a3a3]">
              <span className="text-[#ef4444]">{currentMeta.code}</span> {"// "}
              {currentMeta.navLabel.toUpperCase()}
            </span>
          </span>
        </button>

        {/* Desktop Section Links */}
        <nav
          aria-label="Portfolio sections"
          className="hidden xl:flex items-center gap-1"
        >
          {STATIONS.map((station) => {
            const isActive = station.id === activeStation;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => handleNavClick(station.id)}
                aria-current={isActive ? "true" : undefined}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-xs transition cursor-pointer ${
                  isActive
                    ? "bg-[#dc2626]/18 text-[#f5f0e6] border border-[#ef4444]/45"
                    : "text-[#a3a3a3] border border-transparent hover:text-[#f5f0e6] hover:bg-[#141414]"
                }`}
              >
                {station.navLabel}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Persistent 3D <-> Quick View Toggle + Resume + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Persistent Mode Toggle */}
          <div
            role="group"
            aria-label="View mode switch: 3D Experience or Recruiter Quick View"
            className="inline-flex items-center rounded-xl border border-[#f5f0e6]/14 bg-[#0e0e10] p-0.5"
          >
            <button
              type="button"
              disabled={!webglSupported}
              onClick={() => webglSupported && onModeChange("3d")}
              aria-pressed={mode === "3d"}
              title={
                webglSupported
                  ? "Interactive 3D Command Center"
                  : "WebGL is unavailable on this browser/device"
              }
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[11px] sm:text-xs font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                mode === "3d"
                  ? "bg-[#dc2626] text-white shadow-[0_0_16px_rgba(220,38,38,0.45)]"
                  : "text-[#a3a3a3] hover:text-[#f5f0e6]"
              }`}
            >
              <Box className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>3D</span>
              <span className="hidden md:inline">Experience</span>
            </button>

            <button
              type="button"
              onClick={() => onModeChange("quick")}
              aria-pressed={mode === "quick"}
              title="Clean, fast, WebGL-free Recruiter Quick View"
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[11px] sm:text-xs font-medium transition cursor-pointer ${
                mode === "quick"
                  ? "bg-[#dc2626] text-white shadow-[0_0_16px_rgba(220,38,38,0.45)]"
                  : "text-[#a3a3a3] hover:text-[#f5f0e6]"
              }`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Quick View</span>
            </button>
          </div>

          {/* Resume Download */}
          <a
            href={RESUME_URL}
            download="Manish_Motirale_Resume.pdf"
            aria-label="Download Manish Motirale Resume PDF"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#f5f0e6]/16 bg-[#141414] px-3 py-1.5 font-mono text-xs font-medium text-[#f5f0e6] transition hover:border-[#ef4444]/70 hover:bg-[#1a1112]"
          >
            <Download className="h-3.5 w-3.5 text-[#ef4444]" aria-hidden="true" />
            <span>Resume</span>
          </a>

          {/* Mobile / Tablet Navigation Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle section navigation menu"
            className="inline-flex xl:hidden items-center justify-center rounded-lg border border-[#f5f0e6]/14 bg-[#141414] p-2 text-[#f5f0e6] hover:border-[#ef4444]/60 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4 text-[#ef4444]" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile / Tablet Section Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile section navigation"
          className="xl:hidden border-t border-[#f5f0e6]/10 bg-[#08080a]/98 px-4 py-4"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STATIONS.map((station) => {
              const isActive = station.id === activeStation;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => handleNavClick(station.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left font-mono text-xs transition cursor-pointer ${
                    isActive
                      ? "border-[#ef4444]/60 bg-[#dc2626]/20 text-[#f5f0e6]"
                      : "border-[#f5f0e6]/10 bg-[#141414] text-[#a3a3a3] hover:text-[#f5f0e6]"
                  }`}
                >
                  <span className="text-[10px] text-[#ef4444]">
                    0{station.index + 1}
                  </span>
                  <span>{station.navLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[#f5f0e6]/10 pt-3 sm:hidden">
            <span className="font-mono text-[11px] text-[#a3a3a3]">
              Pune, Maharashtra · SPPU 9.02 CGPA
            </span>
            <a
              href={RESUME_URL}
              download="Manish_Motirale_Resume.pdf"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#ef4444]/60 bg-[#dc2626] px-3 py-1.5 font-mono text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Resume PDF
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
