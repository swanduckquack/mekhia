"use client";

import React from "react";

interface WaxSealMarkProps {
  size?: "sm" | "md";
  className?: string;
}

/**
 * Minimal embossed crimson wax seal bearing the 4-point Meres compass star.
 * Understated archival stamp — no gloss or heavy drop shadow.
 */
export function WaxSealMark({ size = "sm", className = "" }: WaxSealMarkProps) {
  const px = size === "md" ? 36 : 26;
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 select-none ${className}`}
    >
      {/* Organic wax outer rim */}
      <path
        d="M18 1.5C22.4 1.3 26.8 3.1 29.8 6.2C32.9 9.3 34.8 13.7 34.4 18.2C34 22.7 32.1 27.1 28.8 30.1C25.5 33.1 21 34.7 16.5 34.4C12 34.1 7.6 32.1 4.7 28.7C1.8 25.3 0.9 20.6 1.5 16.1C2.1 11.6 4.4 7.3 8 4.6C11.1 2.3 14.6 1.6 18 1.5Z"
        fill="#9E2B25"
      />
      {/* Recessed inner stamp ring */}
      <circle
        cx="18"
        cy="18"
        r="12.2"
        fill="#88221D"
        stroke="#EFE8D8"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      <circle
        cx="18"
        cy="18"
        r="9.8"
        stroke="#EFE8D8"
        strokeOpacity="0.22"
        strokeWidth="0.6"
        strokeDasharray="1.5 2"
      />
      {/* Minimal 4-point Meres star */}
      <path
        d="M18 10.5L19.6 16.4L25.5 18L19.6 19.6L18 25.5L16.4 19.6L10.5 18L16.4 16.4L18 10.5Z"
        fill="#EFE8D8"
        fillOpacity="0.82"
      />
      <circle cx="18" cy="18" r="1.4" fill="#7D1E19" />
    </svg>
  );
}

interface RibbonBookmarkProps {
  className?: string;
  height?: number;
}

/**
 * Minimal hanging crimson silk ribbon bookmark with swallowtail notch.
 */
export function RibbonBookmark({
  className = "",
  height = 38,
}: RibbonBookmarkProps) {
  return (
    <svg
      width="16"
      height={height}
      viewBox="0 0 16 40"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path d="M0 0H16V40L8 33.5L0 40V0Z" fill="#9E2B25" />
      <line
        x1="2.5"
        y1="0"
        x2="2.5"
        y2="36"
        stroke="#EFE8D8"
        strokeOpacity="0.28"
        strokeWidth="0.7"
      />
      <line
        x1="13.5"
        y1="0"
        x2="13.5"
        y2="36"
        stroke="#EFE8D8"
        strokeOpacity="0.28"
        strokeWidth="0.7"
      />
    </svg>
  );
}

interface BrassCornerBracketsProps {
  className?: string;
  size?: "sm" | "md";
}

/**
 * Crisp archival brass/ink corner mounts for folio plates and dossiers.
 */
export function BrassCornerBrackets({
  className = "",
  size = "sm",
}: BrassCornerBracketsProps) {
  const pos =
    size === "md"
      ? {
          tl: "left-2.5 top-2.5 h-3.5 w-3.5",
          tr: "right-2.5 top-2.5 h-3.5 w-3.5",
          bl: "bottom-2.5 left-2.5 h-3.5 w-3.5",
          br: "bottom-2.5 right-2.5 h-3.5 w-3.5",
        }
      : {
          tl: "left-2 top-2 h-2.5 w-2.5",
          tr: "right-2 top-2 h-2.5 w-2.5",
          bl: "bottom-2 left-2 h-2.5 w-2.5",
          br: "bottom-2 right-2 h-2.5 w-2.5",
        };
  return (
    <div
      className={`pointer-events-none absolute inset-0 ${className}`}
      aria-hidden="true"
    >
      <span className={`absolute ${pos.tl} border-l border-t border-brass/55`} />
      <span className={`absolute ${pos.tr} border-r border-t border-brass/55`} />
      <span className={`absolute ${pos.bl} border-b border-l border-brass/55`} />
      <span className={`absolute ${pos.br} border-b border-r border-brass/55`} />
    </div>
  );
}

interface ScrollRollerProps {
  side: "left" | "right";
  className?: string;
}

/**
 * Minimalist turned-espresso & brass-capped cartographer's scroll roller
 * flanking the Atlas map plate on desktop.
 */
export function ScrollRoller({ side, className = "" }: ScrollRollerProps) {
  const isLeft = side === "left";
  return (
    <div
      aria-hidden="true"
      className={`hidden lg:flex flex-col items-center justify-between w-4 shrink-0 select-none ${className}`}
    >
      {/* Top brass finial cap */}
      <div className="flex flex-col items-center">
        <div className="h-2 w-2.5 bg-[#7C532B] border border-[#261B14]/60" />
        <div className="h-2.5 w-4 bg-gradient-to-r from-[#5D3D1F] via-[#A67848] to-[#5D3D1F] border-y border-[#261B14]/60" />
      </div>

      {/* Turned wooden rod body */}
      <div
        className="w-3 flex-1 border-x border-[#261B14]/55"
        style={{
          background: isLeft
            ? "linear-gradient(90deg, #1E140E 0%, #413025 38%, #634936 62%, #261B14 100%)"
            : "linear-gradient(90deg, #261B14 0%, #634936 38%, #413025 62%, #1E140E 100%)",
        }}
      />

      {/* Bottom brass finial cap */}
      <div className="flex flex-col items-center">
        <div className="h-2.5 w-4 bg-gradient-to-r from-[#5D3D1F] via-[#A67848] to-[#5D3D1F] border-y border-[#261B14]/60" />
        <div className="h-2 w-2.5 bg-[#7C532B] border border-[#261B14]/60" />
      </div>
    </div>
  );
}
