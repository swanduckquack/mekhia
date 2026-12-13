"use client";

import React, { useMemo } from "react";
import { MARK_MAP } from "@/lib/mekhia/glyphs";
import { transliterateToMekhia } from "@/lib/mekhia/transliterate";

export type MekhiaSize = "sm" | "md" | "lg" | "hero";

interface MekhiaScriptProps {
  text: string;
  /**
   * Optional authoritative IPA string (e.g. "[ɑ.zu:]", "[i:.rɑ]").
   * Renders exact short ('lawh') vs. long ('im') vowel diacritics and exact phonemes.
   */
  ipa?: string;
  size?: MekhiaSize;
  className?: string;
  useFontFace?: boolean;
}

const SIZE_CONFIG: Record<
  MekhiaSize,
  { emPx: number; wordGap: number; fontClass: string }
> = {
  sm: { emPx: 38, wordGap: 10, fontClass: "text-xl" },
  md: { emPx: 50, wordGap: 13, fontClass: "text-2xl" },
  lg: { emPx: 74, wordGap: 18, fontClass: "text-4xl" },
  hero: { emPx: 98, wordGap: 24, fontClass: "text-5xl md:text-6xl" },
};

/**
 * Per-consonant typographic anchor offsets (OpenType GPOS-style)
 * so upper/lower vowel diacritics never collide with ascenders or descenders.
 */
interface GlyphAnchor {
  hasAscender?: boolean;
  hasDescender?: boolean;
  topDx?: number;
  topDy?: number;
  bottomDx?: number;
  bottomDy?: number;
  rightDx?: number;
}

const GLYPH_ANCHORS: Record<string, GlyphAnchor> = {
  kh: { hasAscender: true, topDx: -12, topDy: -6 },
  th: { hasAscender: true, topDx: -16, topDy: -6 },
  h: { hasAscender: true, topDx: 2, topDy: -22 },
  l: { hasAscender: true, topDx: 2, topDy: -18 },
  w: { hasAscender: true, topDx: -10, topDy: -10 },

  b: { hasDescender: true, bottomDx: 0, bottomDy: 46 },
  j: { hasDescender: true, bottomDx: 0, bottomDy: 44 },
  ng: { hasDescender: true, bottomDx: 0, bottomDy: 46 },
  z: { hasDescender: true, bottomDx: 0, bottomDy: 44 },

  p: { hasDescender: true, bottomDx: -10, bottomDy: 24 },
  m: { hasDescender: true, bottomDx: -10, bottomDy: 24 },
  n: { hasDescender: true, bottomDx: -10, bottomDy: 24 },
  s: { hasDescender: true, bottomDx: -10, bottomDy: 24 },
  sh: { hasDescender: true, bottomDx: -12, bottomDy: 34 },
  rr: { hasDescender: true, bottomDx: -10, bottomDy: 24 },
  r: { hasDescender: true, bottomDx: -12, bottomDy: 34 },
  x: { hasDescender: true, bottomDx: -10, bottomDy: 24 },
};

/**
 * Deterministic micro-variation per glyph (gives an organic hand-inked rhythm
 * like intro_final without ever flickering or looking messy).
 */
function handwrittenJitter(seedStr: string, index: number) {
  let h = 2166136261 ^ index;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const n1 = ((h >>> 0) % 1000) / 1000; // 0..1
  const n2 = (((h >>> 8) >>> 0) % 1000) / 1000; // 0..1
  const dy = (n1 - 0.5) * 2.4; // -1.2 .. +1.2 em-units
  const rot = (n2 - 0.5) * 2.2; // -1.1 .. +1.1 degrees
  return { dy: Number(dy.toFixed(2)), rot: Number(rot.toFixed(2)) };
}

// Unified viewBox height with generous vertical headroom for ascenders + lower vowels
const VB_MIN_Y = -28;
const VB_HEIGHT = 216;
// Consistent 11-degree forward calligraphic italic slant (matching intro_draft_1 / intro_final)
const CALLIGRAPHIC_SLANT_DEG = -11;

export function MekhiaScript({
  text,
  ipa,
  size = "md",
  className = "",
  useFontFace = false,
}: MekhiaScriptProps) {
  const config = SIZE_CONFIG[size];
  const words = useMemo(() => transliterateToMekhia(text, ipa), [text, ipa]);
  const feBasGlyph = MARK_MAP["fe"];

  if (useFontFace) {
    return (
      <span
        className={`font-mekhia-face tracking-widest select-none ${config.fontClass} ${className}`}
        aria-label={`Mekhia script for ${text}`}
        title={`Mekhia script: ${text}`}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex flex-wrap items-center align-middle select-none ${className}`}
      style={{ gap: `${config.wordGap}px` }}
      role="img"
      aria-label={`Mekhia abugida rendering of ${text}`}
      title={ipa ? `Mekhia: ${text} ${ipa}` : `Mekhia: ${text}`}
    >
      {words.map((word, wordIdx) => {
        const padX = 20;
        const vbWidth = Math.max(76, word.totalWidth + padX * 2);
        const svgHeight = config.emPx;
        const svgWidth = Math.round((vbWidth / VB_HEIGHT) * svgHeight);

        let cursorX = padX;

        return (
          <svg
            key={`${wordIdx}-${word.cells.length}`}
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 ${VB_MIN_Y} ${vbWidth} ${VB_HEIGHT}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
          >
            {/* Consistent 11° calligraphic slant anchored around x-height midline (y=65) */}
            <g transform={`translate(12, 65) skewX(${CALLIGRAPHIC_SLANT_DEG}) translate(-12, -65)`}>
              {word.cells.map((cell, cellIdx) => {
                const xOffset = cursorX;
                cursorX += cell.advanceWidth + (cell.afterSyllableBreak ? 2 : 0);

                const anchor = GLYPH_ANCHORS[cell.baseKey] ?? {};
                const nextCell = word.cells[cellIdx + 1];
                const nextAnchor = nextCell
                  ? GLYPH_ANCHORS[nextCell.baseKey] ?? {}
                  : {};

                const { dy, rot } = handwrittenJitter(
                  `${text}-${cell.baseKey}`,
                  wordIdx * 31 + cellIdx
                );

                // Collision-free vowel placement
                let vowelTransform: string | undefined;
                if (cell.vowel) {
                  if (cell.vowel.position === "right") {
                    const vx = cell.baseWidth - 3 + (anchor.rightDx ?? 0);
                    vowelTransform = `translate(${vx}, 0)`;
                  } else if (cell.vowel.position === "above") {
                    const vx = cell.baseWidth / 2 + (anchor.topDx ?? 0);
                    const vy = anchor.topDy ?? 0;
                    vowelTransform = `translate(${vx}, ${vy})`;
                  } else {
                    const vx = cell.baseWidth / 2 + (anchor.bottomDx ?? 0);
                    const vy = anchor.bottomDy ?? 0;
                    vowelTransform = `translate(${vx}, ${vy})`;
                  }
                }

                // Collision-free Fe Bas arch placement
                const upperBusy =
                  Boolean(anchor.hasAscender || nextAnchor.hasAscender) ||
                  cell.vowel?.position === "above" ||
                  nextCell?.vowel?.position === "above";
                const lowerBusy =
                  Boolean(anchor.hasDescender || nextAnchor.hasDescender) ||
                  cell.vowel?.position === "below" ||
                  nextCell?.vowel?.position === "below";

                const feBasBelow = Boolean(
                  cell.connectNext && upperBusy && !lowerBusy
                );
                const feBasLiftY = upperBusy && lowerBusy ? -22 : -4;

                return (
                  <g
                    key={cellIdx}
                    transform={`translate(${xOffset}, ${dy}) rotate(${rot}, ${cell.baseWidth / 2}, 65)`}
                  >
                    {/* Suffix leading indicator */}
                    {cell.isSuffix && (
                      <rect
                        x="-9"
                        y="63"
                        width="9"
                        height="3.2"
                        fill="currentColor"
                        opacity="0.45"
                      />
                    )}

                    {/* Calligraphic filled base glyph with subtle broad-nib ink richness */}
                    <path
                      d={cell.basePath}
                      fill="currentColor"
                      fillRule="evenodd"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinejoin="round"
                      paintOrder="stroke fill"
                    />

                    {/* Calligraphic filled vowel diacritic */}
                    {cell.vowel?.path && (
                      <path
                        d={cell.vowel.path}
                        transform={vowelTransform}
                        fill="currentColor"
                        fillRule="evenodd"
                        stroke="currentColor"
                        strokeWidth="1.0"
                        strokeLinejoin="round"
                        paintOrder="stroke fill"
                      />
                    )}

                    {/* Authentic traced Fe Bas arch bridging true consonant clusters */}
                    {cell.connectNext && nextCell && feBasGlyph && (
                      <g
                        transform={
                          feBasBelow
                            ? `translate(${cell.baseWidth - feBasGlyph.width / 2}, 140) scale(1, -1)`
                            : `translate(${cell.baseWidth - feBasGlyph.width / 2}, ${feBasLiftY})`
                        }
                      >
                        <path
                          d={feBasGlyph.path}
                          fill="currentColor"
                          fillRule="evenodd"
                          stroke="currentColor"
                          strokeWidth="0.9"
                          strokeLinejoin="round"
                        />
                      </g>
                    )}

                    {/* Prefix trailing indicator */}
                    {cell.isPrefix && (
                      <rect
                        x={cell.advanceWidth - 2}
                        y="63"
                        width="9"
                        height="3.2"
                        fill="currentColor"
                        opacity="0.45"
                      />
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        );
      })}
    </span>
  );
}
