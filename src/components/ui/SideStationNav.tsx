"use client";

import React from "react";
import { STATIONS, type StationId } from "@/data/portfolio";

interface SideStationNavProps {
  activeStation: StationId;
  onNavigateStation: (id: StationId) => void;
}

export function SideStationNav({
  activeStation,
  onNavigateStation,
}: SideStationNavProps) {
  return (
    <aside
      aria-label="Station waypoint navigation"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
    >
      <div className="flex flex-col items-center gap-3 rounded-full border border-[#f5f0e6]/12 bg-[#0a0a0c]/80 px-2 py-3.5 backdrop-blur-md">
        {STATIONS.map((station) => {
          const isActive = station.id === activeStation;
          return (
            <button
              key={station.id}
              type="button"
              onClick={() => onNavigateStation(station.id)}
              aria-label={`Jump to station ${station.index + 1}: ${station.navLabel}`}
              aria-current={isActive ? "true" : undefined}
              className="group relative flex h-4 w-4 items-center justify-center cursor-pointer"
            >
              <span
                className={`pointer-events-none absolute right-7 whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-all ${
                  isActive
                    ? "border border-[#ef4444]/45 bg-[#0e0e10]/95 text-[#f5f0e6] opacity-100"
                    : "border border-[#f5f0e6]/10 bg-[#141414]/95 text-[#a3a3a3] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                }`}
              >
                {station.index + 1}. {station.navLabel}
              </span>
              <span
                className={`block rounded-full transition-all duration-200 ${
                  isActive
                    ? "h-2.5 w-2.5 bg-[#ef4444] shadow-[0_0_10px_#ef4444]"
                    : "h-1.5 w-1.5 bg-[#f5f0e6]/35 group-hover:bg-[#ef4444]/80"
                }`}
              />
            </button>
          );
        })}
      </div>

      <span className="rounded-md border border-[#f5f0e6]/10 bg-[#050505]/80 px-2 py-0.5 font-mono text-[10px] text-[#a3a3a3]">
        <kbd className="text-[#f5f0e6]">1–7</kbd>
      </span>
    </aside>
  );
}
