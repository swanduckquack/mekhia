"use client";

import React from "react";
import { motion } from "framer-motion";

export function WorldCrestPlaceholder({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative mx-auto flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44 ${className}`}
      aria-label="Astrolabe emblem of the Kingdom of Meres and Continent of Lausier"
    >
      {/* Ambient radial halo */}
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.20)_0%,rgba(124,156,184,0.08)_48%,transparent_72%)] blur-xl" />

      {/* Outer rotating celestial ring */}
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full text-gold/70"
        fill="none"
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
      >
        <circle
          cx="100"
          cy="100"
          r="92"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="4 5"
        />
        <circle
          cx="100"
          cy="100"
          r="82"
          stroke="#7C9CB4"
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
        {/* 8 cardinal / ordinal ticks for the Order of Veritea */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 45 * Math.PI) / 180;
          const x1 = 100 + Math.cos(angle) * 76;
          const y1 = 100 + Math.sin(angle) * 76;
          const x2 = 100 + Math.cos(angle) * 92;
          const y2 = 100 + Math.sin(angle) * 92;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth={i % 2 === 0 ? "1.4" : "0.9"}
            />
          );
        })}
      </motion.svg>

      {/* Inner counter-rotating astrolabe arc */}
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full text-celestial/75"
        fill="none"
        animate={{ rotate: -360 }}
        transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
      >
        <ellipse
          cx="100"
          cy="100"
          rx="62"
          ry="34"
          stroke="currentColor"
          strokeWidth="0.9"
          transform="rotate(-24 100 100)"
        />
        <ellipse
          cx="100"
          cy="100"
          rx="62"
          ry="34"
          stroke="#D4AF37"
          strokeOpacity="0.55"
          strokeWidth="0.9"
          transform="rotate(24 100 100)"
        />
        <circle cx="100" cy="38" r="2.8" fill="#D4AF37" />
        <circle cx="100" cy="162" r="2.2" fill="#7C9CB4" />
      </motion.svg>

      {/* Central Sun-Star Seal */}
      <svg
        viewBox="0 0 120 120"
        className="relative h-20 w-20 text-gold drop-shadow-[0_0_12px_rgba(212,175,55,0.45)] sm:h-24 sm:w-24"
        fill="none"
      >
        <polygon
          points="60,12 70,46 106,60 70,74 60,108 50,74 14,60 50,46"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <polygon
          points="60,26 66,52 92,60 66,68 60,94 54,68 28,60 54,52"
          stroke="#EAE6DC"
          strokeOpacity="0.65"
          strokeWidth="0.9"
        />
        <circle
          cx="60"
          cy="60"
          r="9"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="#0B0D12"
        />
        <circle cx="60" cy="60" r="3" fill="#D4AF37" />
      </svg>
    </div>
  );
}
