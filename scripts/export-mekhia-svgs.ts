import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  EMPTY_VOWEL_PATH,
  EMPTY_VOWEL_WIDTH,
  MEKHIA_CONSONANTS,
  MEKHIA_EM_HEIGHT,
  MEKHIA_MARKS,
  MEKHIA_NUMERALS,
  MEKHIA_VOWELS,
} from "../src/lib/mekhia/glyphs";

const OUT_DIR = resolve(process.cwd(), "public/fonts/mekhia-svgs");
// Bake the consistent 11° calligraphic italic slant into exported FontForge SVGs
const SLANT_GROUP_OPEN = `  <g transform="translate(14, 65) skewX(-11) translate(-14, -65)">`;
const SLANT_GROUP_CLOSE = `  </g>`;

function wrapSvg(inner: string, width: number): string {
  const w = Math.max(104, Math.ceil(width + 18));
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${MEKHIA_EM_HEIGHT}" width="${w * 4}" height="${MEKHIA_EM_HEIGHT * 4}" fill="none">
${SLANT_GROUP_OPEN}
${inner}
${SLANT_GROUP_CLOSE}
</svg>
`;
}

function writeGlyph(subdir: string, filename: string, inner: string, width: number) {
  const dir = resolve(OUT_DIR, subdir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, `${filename}.svg`), wrapSvg(inner, width), "utf-8");
}

function main() {
  let count = 0;

  writeGlyph(
    "vowels",
    "empty_vowel_carrier",
    `    <path d="${EMPTY_VOWEL_PATH}" fill="#0E0E0E" fill-rule="evenodd" stroke="#0E0E0E" stroke-width="1.25" stroke-linejoin="round" />`,
    EMPTY_VOWEL_WIDTH + 8
  );
  count += 1;

  for (const c of MEKHIA_CONSONANTS) {
    const safeName = `${c.key}_${c.name.replace(/\s+/g, "_")}`;
    writeGlyph(
      "consonants",
      safeName,
      `    <path d="${c.path}" fill="#0E0E0E" fill-rule="evenodd" stroke="#0E0E0E" stroke-width="1.25" stroke-linejoin="round" />`,
      c.width + 8
    );
    count += 1;
  }

  for (const v of MEKHIA_VOWELS) {
    const safeName = v.name.replace(/\s+/g, "_");
    const tx = v.position === "right" ? 40 : 60;
    writeGlyph(
      "vowels",
      safeName,
      `    <path d="${v.path}" transform="translate(${tx}, 0)" fill="#0E0E0E" fill-rule="evenodd" stroke="#0E0E0E" stroke-width="1.0" stroke-linejoin="round" />`,
      120
    );
    count += 1;
  }

  for (const n of MEKHIA_NUMERALS) {
    writeGlyph(
      "numerals",
      `${n.key}_${n.name}`,
      `    <path d="${n.path}" fill="#0E0E0E" fill-rule="evenodd" stroke="#0E0E0E" stroke-width="1.25" stroke-linejoin="round" />`,
      n.width + 8
    );
    count += 1;
  }

  for (const m of MEKHIA_MARKS) {
    const safeName = m.name.replace(/\s+/g, "_");
    writeGlyph(
      "marks",
      safeName,
      `    <path d="${m.path}" fill="#0E0E0E" fill-rule="evenodd" stroke="#0E0E0E" stroke-width="1.25" stroke-linejoin="round" />`,
      m.width + 8
    );
    count += 1;
  }

  console.log(`Exported ${count} slanted calligraphic Mekhia SVG glyphs into ${OUT_DIR}`);
}

main();
