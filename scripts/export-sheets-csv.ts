import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Character, LexiconDefinition, LexiconEntry } from "../src/types/database";

interface ThaiLexiconOverride {
  definitions: LexiconDefinition[];
  etymology: string;
  exampleEn: string;
}

const OUT_DIR = resolve(process.cwd(), "exports");

function escapeCsvCell(value: string | null | undefined): string {
  const s = (value ?? "").replace(/\r?\n/g, " ").trim();
  if (s.includes(",") || s.includes("\"") || s.includes("\n")) {
    return `"${s.replace(/"/g, "\"\"")}"`;
  }
  return s;
}

function toCsvLine(cells: (string | null | undefined)[]): string {
  return cells.map(escapeCsvCell).join(",");
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  const lexicon = JSON.parse(
    readFileSync(resolve(process.cwd(), "src/data/lexicon.json"), "utf-8")
  ) as LexiconEntry[];

  const lexiconTh = JSON.parse(
    readFileSync(resolve(process.cwd(), "src/data/lexicon-th.json"), "utf-8")
  ) as Record<string, ThaiLexiconOverride>;

  const slugToHeadword = new Map(lexicon.map((e) => [e.slug, e.headword]));

  // 1. Export vreyan-dictionary.csv
  const dictHeaders = [
    "headword",
    "ipa",
    "pos",
    "register",
    "definition_en",
    "definition_th",
    "etymology_en",
    "etymology_th",
    "example_vreyan",
    "example_gloss",
    "example_en",
    "example_th",
    "see_also",
    "audio_url",
    "slug",
  ];

  const dictLines: string[] = [toCsvLine(dictHeaders)];

  for (const entry of lexicon) {
    const th = lexiconTh[entry.slug];
    const register = entry.definitions.find((d) => d.register)?.register ?? "";
    const defEn = entry.definitions.map((d) => d.text).join(" | ");
    const defTh = th ? th.definitions.map((d) => d.text).join(" | ") : "";
    const seeAlsoReadable = (entry.see_also ?? [])
      .map((s) => slugToHeadword.get(s) ?? s)
      .join(", ");

    dictLines.push(
      toCsvLine([
        entry.headword,
        entry.ipa,
        entry.pos,
        register,
        defEn,
        defTh,
        entry.etymology ?? "",
        th?.etymology ?? "",
        entry.example?.vreyan ?? "",
        entry.example?.gloss ?? "",
        entry.example?.en ?? "",
        th?.exampleEn ?? "",
        seeAlsoReadable,
        entry.audio_url ?? "",
        entry.slug,
      ])
    );
  }

  const dictOutPath = resolve(OUT_DIR, "vreyan-dictionary.csv");
  // Prepend UTF-8 BOM (\uFEFF) so Google Sheets & Excel preserve IPA & Thai cleanly
  writeFileSync(dictOutPath, "\uFEFF" + dictLines.join("\r\n") + "\r\n", "utf-8");

  // 2. Export vreyan-characters.csv
  const characters = JSON.parse(
    readFileSync(resolve(process.cwd(), "src/data/characters.json"), "utf-8")
  ) as Character[];

  const charHeaders = [
    "name",
    "ipa",
    "title",
    "faction",
    "region",
    "summary",
    "portrait_url",
    "accent_color",
    "slug",
  ];

  const charLines: string[] = [toCsvLine(charHeaders)];
  for (const c of characters) {
    const ipaMatch = c.vreyan_name.match(/\[[^\]]+\]/);
    const ipa = ipaMatch ? ipaMatch[0] : "";
    charLines.push(
      toCsvLine([
        c.name,
        ipa,
        c.title,
        c.faction,
        c.region,
        c.summary,
        c.portrait_url ?? "",
        c.accent_color ?? "#B83227",
        c.slug,
      ])
    );
  }

  const charOutPath = resolve(OUT_DIR, "vreyan-characters.csv");
  writeFileSync(charOutPath, "\uFEFF" + charLines.join("\r\n") + "\r\n", "utf-8");

  console.log(`Exported ${lexicon.length} dictionary rows -> ${dictOutPath}`);
  console.log(`Exported ${characters.length} character rows -> ${charOutPath}`);
}

main();
