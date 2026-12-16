"use client";

import React, { useMemo } from "react";
import { MARK_MAP } from "@/lib/mekhia/glyphs";
import {
  MODERN_CONSONANTS,
  MODERN_EMPTY_VOWEL,
  MODERN_SYMBOLS,
  MODERN_VOWELS,
} from "@/lib/mekhia/modernGlyphs";
import { transliterateToMekhia } from "@/lib/mekhia/transliterate";
import {
  useLocale,
  type MekhiaScriptStyle,
} from "@/lib/i18n/LocaleContext";

export type MekhiaSize = "sm" | "md" | "lg" | "hero";

interface MekhiaScriptProps {
  text: string;
  /**
   * Optional authoritative IPA string (e.g. "[ɑ.zu:]", "[i:.rɑ]").
   * When omitted, text is automatically resolved against the 612-word lexicon IPA map.
   */
  ipa?: string;
  size?: MekhiaSize;
  className?: string;
  useFontFace?: boolean;
  styleMode?: MekhiaScriptStyle;
}

const SIZE_CONFIG: Record<
  MekhiaSize,
  { emPx: number; clauseGap: number; fontClass: string }
> = {
  sm: { emPx: 38, clauseGap: 8, fontClass: "text-xl" },
  md: { emPx: 50, clauseGap: 10, fontClass: "text-2xl" },
  lg: { emPx: 74, clauseGap: 14, fontClass: "text-4xl" },
  hero: { emPx: 98, clauseGap: 18, fontClass: "text-5xl md:text-6xl" },
};

interface GlyphAnchor {
  hasAscender?: boolean;
  hasDescender?: boolean;
  topDx?: number;
  topDy?: number;
  bottomDx?: number;
  bottomDy?: number;
  rightDx?: number;
  /** Tilt 'a' diagonally along curved-right consonants (g, kh, k, d, t, th, f, v) */
  diagonalA?: boolean;
}

/**
 * Calligraphic anchor offsets:
 * - Upper vowels clear tall ascenders (l, h, kh, th, w).
 * - Lower vowels tuck snugly under the main bowl next to descender tails
 *   (allowing natural slight calligraphic overlap like intro_final.png).
 * - Curved-right consonants tuck 'a' diagonally along their right slope.
 */
const GLYPH_ANCHORS: Record<string, GlyphAnchor> = {
  // Curved-right consonants (diagonal tucked 'a')
  g: { diagonalA: true, rightDx: -9 },
  kh: { hasAscender: true, topDx: -14, topDy: -8, diagonalA: true, rightDx: -9 },
  k: { diagonalA: true, rightDx: -9 },
  d: { diagonalA: true, rightDx: -8 },
  t: { diagonalA: true, rightDx: -8 },
  th: { hasAscender: true, topDx: -18, topDy: -8, diagonalA: true, rightDx: -10 },
  f: { diagonalA: true, rightDx: -8 },
  v: { diagonalA: true, rightDx: -8 },

  // Tall ascenders
  h: { hasAscender: true, topDx: 2, topDy: -44, rightDx: -4 },
  l: { hasAscender: true, topDx: 4, topDy: -38, bottomDx: 2, bottomDy: 2, rightDx: -4 },
  w: { hasAscender: true, topDx: -14, topDy: -14, rightDx: -4 },

  // Consonants with tails — vowels tucked close right under the bowl / beside the tail
  b: { hasDescender: true, bottomDx: -4, bottomDy: 16, rightDx: -4 },
  j: { hasDescender: true, bottomDx: 2, bottomDy: 14, rightDx: -4 },
  ng: { hasDescender: true, bottomDx: -6, bottomDy: 16, rightDx: -4 },
  z: { hasDescender: true, bottomDx: -8, bottomDy: 14, rightDx: -4 },
  p: { hasDescender: true, bottomDx: -10, bottomDy: 8, rightDx: -4 },
  m: { hasDescender: true, bottomDx: -12, bottomDy: 8, rightDx: -4 },
  n: { hasDescender: true, bottomDx: -12, bottomDy: 8, rightDx: -4 },
  s: { hasDescender: true, bottomDx: -12, bottomDy: 8, rightDx: -4 },
  sh: { hasDescender: true, bottomDx: -14, bottomDy: 10, rightDx: -6 },
  rr: { hasDescender: true, bottomDx: -12, bottomDy: 8, rightDx: -4 },
  r: { hasDescender: true, bottomDx: -14, bottomDy: 10, rightDx: -6 },
  x: { hasDescender: true, bottomDx: -12, bottomDy: 8, rightDx: -4 },
};

function handwrittenJitter(seedStr: string, index: number) {
  let h = 2166136261 ^ index;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const n1 = ((h >>> 0) % 1000) / 1000;
  const n2 = (((h >>> 8) >>> 0) % 1000) / 1000;
  const dy = (n1 - 0.5) * 2.2;
  const rot = (n2 - 0.5) * 2.0;
  return { dy: Number(dy.toFixed(2)), rot: Number(rot.toFixed(2)) };
}

const VB_MIN_Y = -52;
const VB_HEIGHT = 236;
const CALLIGRAPHIC_SLANT_DEG = -11;

export const MekhiaScript = React.memo(function MekhiaScript({
  text,
  ipa,
  size = "md",
  className = "",
  useFontFace = false,
  styleMode,
}: MekhiaScriptProps) {
  const { scriptStyle } = useLocale();
  const activeStyle = styleMode ?? scriptStyle;
  const isModern = activeStyle === "modern";
  const isItalic = activeStyle === "handwritten-italic";
  const isHandwritten =
    activeStyle === "handwritten-italic" || activeStyle === "handwritten";

  const config = SIZE_CONFIG[size];
  const chunks = useMemo(() => transliterateToMekhia(text, ipa), [text, ipa]);
  const feBasTraced = MARK_MAP["fe"];
  const feBasModern = MODERN_SYMBOLS["fe"];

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
      style={{ gap: `${config.clauseGap}px` }}
      role="img"
      aria-label={`Mekhia abugida rendering of ${text}`}
      title={ipa ? `Mekhia: ${text} ${ipa}` : `Mekhia: ${text}`}
    >
      {chunks.map((chunk, chunkIdx) => {
        const padX = 14;

        const computedCells = chunk.cells.map((cell) => {
          const isTopAOnY =
            cell.baseKey === "y" &&
            (cell.vowel?.key === "a" || cell.vowel?.key === "a:");

          if (!isModern) {
            return {
              cell,
              isTopAOnY,
              baseWidth: cell.baseWidth,
              advance: cell.advanceWidth,
              modernBase: undefined,
              modernVowel: undefined,
            };
          }

          const modernBase =
            cell.baseKey === "empty"
              ? MODERN_EMPTY_VOWEL
              : MODERN_CONSONANTS[cell.baseKey] ?? MODERN_SYMBOLS[cell.baseKey];
          const modernVowel = cell.vowel ? MODERN_VOWELS[cell.vowel.key] : undefined;
          const bw = modernBase?.width ?? cell.baseWidth;
          const extra = isTopAOnY
            ? 0
            : modernVowel?.extraWidth
            ? Math.max(12, modernVowel.extraWidth - 4)
            : 0;
          const sidebearing = cell.connectNext ? 1 : 4;
          return {
            cell,
            isTopAOnY,
            baseWidth: bw,
            advance: bw + extra + sidebearing + (cell.afterPunctuation ? 10 : 0),
            modernBase,
            modernVowel,
          };
        });

        const totalW = computedCells.reduce((s, c) => s + c.advance, 0);
        const vbWidth = Math.max(64, totalW + padX * 2);
        const svgHeight = config.emPx;
        const svgWidth = Math.round((vbWidth / VB_HEIGHT) * svgHeight);

        let cursorX = padX;

        return (
          <svg
            key={`${chunkIdx}-${chunk.cells.length}`}
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 ${VB_MIN_Y} ${vbWidth} ${VB_HEIGHT}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
          >
            <g
              transform={
                isItalic
                  ? `translate(12, 65) skewX(${CALLIGRAPHIC_SLANT_DEG}) translate(-12, -65)`
                  : undefined
              }
            >
              {computedCells.map((item, cellIdx) => {
                const { cell, isTopAOnY, baseWidth, advance, modernBase, modernVowel } =
                  item;
                const xOffset = cursorX;
                cursorX += advance;

                const anchor = GLYPH_ANCHORS[cell.baseKey] ?? {};
                const nextCell = chunk.cells[cellIdx + 1];
                const nextAnchor = nextCell
                  ? GLYPH_ANCHORS[nextCell.baseKey] ?? {}
                  : {};

                const { dy, rot } = isHandwritten
                  ? handwrittenJitter(
                      `${text}-${cell.baseKey}`,
                      chunkIdx * 31 + cellIdx
                    )
                  : { dy: 0, rot: 0 };

                const isAVowel =
                  cell.vowel?.key === "a" || cell.vowel?.key === "a:";

                let vowelTransform: string | undefined;
                if (cell.vowel && !isTopAOnY) {
                  if (cell.vowel.position === "right") {
                    const vx = baseWidth - 3 + (anchor.rightDx ?? -3);
                    if (isAVowel && anchor.diagonalA) {
                      // Diagonal 'a' bar tucked snugly along the right slope of g, kh, k, d, t, th, f, v
                      vowelTransform = `translate(${vx}, 0) rotate(14, 10, 65)`;
                    } else {
                      vowelTransform = `translate(${vx}, 0)`;
                    }
                  } else if (cell.vowel.position === "above") {
                    const vx = baseWidth / 2 + (anchor.topDx ?? 0);
                    const vy = anchor.topDy ?? 0;
                    vowelTransform = `translate(${vx}, ${vy})`;
                  } else {
                    const vx = baseWidth / 2 + (anchor.bottomDx ?? 0);
                    const vy = anchor.bottomDy ?? -2;
                    vowelTransform = `translate(${vx}, ${vy})`;
                  }
                }

                const upperBusy =
                  Boolean(anchor.hasAscender || nextAnchor.hasAscender) ||
                  cell.vowel?.position === "above" ||
                  nextCell?.vowel?.position === "above" ||
                  isTopAOnY;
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
                    transform={
                      isHandwritten
                        ? `translate(${xOffset}, ${dy}) rotate(${rot}, ${baseWidth / 2}, 65)`
                        : `translate(${xOffset}, 0)`
                    }
                  >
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

                    {/* Special Mekhia Rule: 'a' / 'a:' on 'y' (ya yakh) sits as a horizontal bar ON TOP */}
                    {isTopAOnY && cell.vowel && (
                      <g>
                        {isModern ? (
                          <>
                            <path
                              d={`M 14 24 H ${baseWidth - 14}`}
                              stroke="currentColor"
                              strokeWidth="7.8"
                              strokeLinecap="butt"
                            />
                            {cell.vowel.key === "a:" && (
                              <path
                                d={`M 22 12 H ${baseWidth - 14} V 24`}
                                stroke="currentColor"
                                strokeWidth="6.5"
                                strokeLinecap="butt"
                              />
                            )}
                          </>
                        ) : (
                          <>
                            <path
                              d={`M 12 24 Q ${baseWidth / 2} 21 ${baseWidth - 12} 23`}
                              stroke="currentColor"
                              strokeWidth="5.4"
                              strokeLinecap="round"
                            />
                            {cell.vowel.key === "a:" && (
                              <path
                                d={`M 18 14 Q ${baseWidth / 2} 12 ${baseWidth - 12} 14 L ${baseWidth - 14} 23`}
                                stroke="currentColor"
                                strokeWidth="4.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            )}
                          </>
                        )}
                      </g>
                    )}

                    {isModern && modernBase ? (
                      <>
                        <path
                          d={modernBase.path}
                          stroke="currentColor"
                          strokeWidth="9.2"
                          strokeLinecap="butt"
                          strokeLinejoin="round"
                        />
                        {modernBase.dots?.map((d, dIdx) => (
                          <circle
                            key={dIdx}
                            cx={d.cx}
                            cy={d.cy}
                            r={d.r}
                            fill="currentColor"
                          />
                        ))}

                        {modernVowel && !isTopAOnY && (
                          <g transform={vowelTransform}>
                            {modernVowel.path && (
                              <path
                                d={modernVowel.path}
                                stroke="currentColor"
                                strokeWidth="7.8"
                                strokeLinecap="butt"
                                strokeLinejoin="round"
                              />
                            )}
                            {modernVowel.dots?.map((d, dIdx) => (
                              <circle
                                key={dIdx}
                                cx={d.cx}
                                cy={d.cy}
                                r={d.r}
                                fill="currentColor"
                              />
                            ))}
                          </g>
                        )}

                        {cell.connectNext && nextCell && feBasModern && (
                          <g
                            transform={
                              feBasBelow
                                ? `translate(${baseWidth - feBasModern.width / 2}, 140) scale(1, -1)`
                                : `translate(${baseWidth - feBasModern.width / 2}, ${feBasLiftY})`
                            }
                          >
                            <path
                              d={feBasModern.path}
                              stroke="currentColor"
                              strokeWidth="6.8"
                              strokeLinecap="butt"
                            />
                          </g>
                        )}
                      </>
                    ) : (
                      <>
                        <path
                          d={cell.basePath}
                          fill="currentColor"
                          fillRule="evenodd"
                          stroke="currentColor"
                          strokeWidth={isItalic ? "1.25" : "0.8"}
                          strokeLinejoin="round"
                          paintOrder="stroke fill"
                        />

                        {cell.vowel?.path && !isTopAOnY && (
                          <path
                            d={cell.vowel.path}
                            transform={vowelTransform}
                            fill="currentColor"
                            fillRule="evenodd"
                            stroke="currentColor"
                            strokeWidth={isItalic ? "1.0" : "0.6"}
                            strokeLinejoin="round"
                            paintOrder="stroke fill"
                          />
                        )}

                        {cell.connectNext && nextCell && feBasTraced && (
                          <g
                            transform={
                              feBasBelow
                                ? `translate(${baseWidth - feBasTraced.width / 2}, 140) scale(1, -1)`
                                : `translate(${baseWidth - feBasTraced.width / 2}, ${feBasLiftY})`
                            }
                          >
                            <path
                              d={feBasTraced.path}
                              fill="currentColor"
                              fillRule="evenodd"
                              stroke="currentColor"
                              strokeWidth="0.9"
                              strokeLinejoin="round"
                            />
                          </g>
                        )}
                      </>
                    )}

                    {cell.isPrefix && (
                      <rect
                        x={advance - 2}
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
});
