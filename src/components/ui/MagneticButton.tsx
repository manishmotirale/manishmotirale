"use client";

import React, { useRef, useState } from "react";

interface BaseProps {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
  strength?: number;
  ariaLabel?: string;
}

type ButtonAsButton = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
    href?: undefined;
  };

type ButtonAsAnchor = BaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
    href: string;
  };

export type MagneticButtonProps = ButtonAsButton | ButtonAsAnchor;

export function MagneticButton(props: MagneticButtonProps) {
  const {
    children,
    className = "",
    variant = "primary",
    strength = 0.22,
    ariaLabel,
    ...rest
  } = props;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy });
  };

  const handlePointerLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const variantClasses =
    variant === "primary"
      ? "bg-[#dc2626] text-white border border-[#ef4444]/80 hover:bg-[#b91c1c] shadow-[0_0_24px_rgba(220,38,38,0.35)] hover:shadow-[0_0_32px_rgba(239,68,68,0.55)]"
      : variant === "secondary"
        ? "bg-[#141414]/90 text-[#f5f0e6] border border-[#f5f0e6]/16 hover:border-[#ef4444]/60 hover:bg-[#1b1314]"
        : "bg-transparent text-[#f5f0e6] border border-transparent hover:border-[#f5f0e6]/15 hover:bg-[#141414]/70";

  const sharedClasses = `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium tracking-wide transition-colors duration-200 select-none cursor-pointer ${variantClasses} ${className}`;

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)"
            : "transform 60ms linear",
      }}
      className="inline-block"
    >
      {"href" in rest && typeof rest.href === "string" ? (
        <a
          {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {children}
        </a>
      ) : (
        <button
          type="button"
          {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {children}
        </button>
      )}
    </div>
  );
}
