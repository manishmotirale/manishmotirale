"use client";

import React, { useEffect, useState } from "react";

interface TypedSubtitleProps {
  text: string;
  reducedMotion?: boolean;
}

export function TypedSubtitle({
  text,
  reducedMotion = false,
}: TypedSubtitleProps) {
  const [typedState, setTypedState] = useState<{ target: string; count: number }>({
    target: text,
    count: 0,
  });

  useEffect(() => {
    if (reducedMotion) return;

    const interval = window.setInterval(() => {
      setTypedState((prev) => {
        const baseCount = prev.target === text ? prev.count : 0;
        if (baseCount >= text.length) {
          window.clearInterval(interval);
          return { target: text, count: text.length };
        }
        return { target: text, count: baseCount + 1 };
      });
    }, 26);

    return () => window.clearInterval(interval);
  }, [text, reducedMotion]);

  const visibleCount = reducedMotion
    ? text.length
    : typedState.target === text
      ? typedState.count
      : 0;

  return (
    <p className="font-mono text-xs sm:text-sm md:text-base text-[#ef4444]">
      {/* Screen readers read full text immediately without waiting for typing */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, visibleCount)}
        <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-[#ef4444] animate-pulse" />
      </span>
    </p>
  );
}
