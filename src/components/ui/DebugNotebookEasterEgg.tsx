"use client";

import React, { useState } from "react";
import { BookOpen, Sparkles, X } from "lucide-react";
import { NOTEBOOK_EASTER_EGG } from "@/data/portfolio";

interface DebugNotebookEasterEggProps {
  isOpen?: boolean;
  onToggle?: (next: boolean) => void;
}

export function DebugNotebookEasterEgg({
  isOpen: controlledOpen,
  onToggle,
}: DebugNotebookEasterEggProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;

  const toggle = () => {
    const next = !open;
    setInternalOpen(next);
    onToggle?.(next);
  };

  return (
    <div className="relative rounded-2xl border border-[#f5f0e6]/12 bg-[#0a0a0c]/95 p-4 sm:p-5 shadow-[0_16px_40px_rgba(0,0,0,0.75)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-9 items-center justify-center rounded border border-[#f5f0e6]/25 bg-[#050505] shadow-[0_0_16px_rgba(220,38,38,0.2)]">
            <BookOpen className="h-4 w-4 text-[#ef4444]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ef4444]">
              {`${NOTEBOOK_EASTER_EGG.caseLabel} // EASTER EGG`}
            </p>
            <h3 className="font-heading text-base font-semibold text-[#f5f0e6]">
              The Black {NOTEBOOK_EASTER_EGG.coverTitle}
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className="inline-flex items-center gap-2 rounded-lg border border-[#ef4444]/40 bg-[#141414] px-3.5 py-2 font-mono text-xs text-[#f5f0e6] transition hover:border-[#ef4444] hover:bg-[#7f1d1d]/30 cursor-pointer"
        >
          {open ? (
            <>
              <X className="h-3.5 w-3.5 text-[#ef4444]" aria-hidden="true" />
              Close Notebook
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-[#ef4444]" aria-hidden="true" />
              Open Black Notebook
            </>
          )}
        </button>
      </div>

      {open && (
        <div
          role="region"
          aria-label="Debug Note Easter Egg Quote"
          className="mt-4 rounded-xl border border-[#ef4444]/35 bg-gradient-to-br from-[#050505] via-[#120708] to-[#050505] p-4 sm:p-5"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#a3a3a3]">
            Entry #902 — Incident Log
          </p>
          <blockquote className="mt-2 font-heading text-lg sm:text-xl font-bold tracking-tight text-[#f5f0e6] crimson-glow-text">
            &ldquo;{NOTEBOOK_EASTER_EGG.quote}&rdquo;
          </blockquote>
          <p className="mt-2 font-mono text-xs text-[#fca5a5]">
            {NOTEBOOK_EASTER_EGG.subtext}
          </p>
        </div>
      )}
    </div>
  );
}
