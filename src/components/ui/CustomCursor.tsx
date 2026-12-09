"use client";

import React, { useEffect, useRef, useState } from "react";

function getCursorEnabledSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  return finePointer && !reducedMotion;
}

export function CustomCursor() {
  const glowRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setEnabled(getCursorEnabledSnapshot());
    });
    const mqlPointer = window.matchMedia("(pointer: fine)");
    const mqlReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setEnabled(getCursorEnabledSnapshot());
    mqlPointer.addEventListener("change", onChange);
    mqlReduced.addEventListener("change", onChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      mqlPointer.removeEventListener("change", onChange);
      mqlReduced.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let targetX = -200;
    let targetY = -200;
    let currentX = -200;
    let currentY = -200;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const isHoverable = Boolean(
        target?.closest(
          "a, button, input, textarea, [role='button'], [data-cursor='interactive']"
        )
      );
      setInteractive(isHoverable);
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden hidden md:block"
    >
      <div
        ref={glowRef}
        className="-ml-28 -mt-28 h-56 w-56 rounded-full will-change-transform transition-opacity duration-300"
        style={{
          background: interactive
            ? "radial-gradient(circle, rgba(239,68,68,0.22) 0%, rgba(220,38,38,0.06) 42%, transparent 72%)"
            : "radial-gradient(circle, rgba(220,38,38,0.13) 0%, rgba(220,38,38,0.03) 45%, transparent 70%)",
        }}
      />
      <div
        ref={dotRef}
        className={`-ml-2 -mt-2 h-4 w-4 rounded-full border transition-all duration-150 will-change-transform ${
          interactive
            ? "scale-150 border-[#ef4444] bg-[#dc2626]/25"
            : "scale-100 border-[#f5f0e6]/40 bg-transparent"
        }`}
      />
    </div>
  );
}
