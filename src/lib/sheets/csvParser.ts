import type {
  Character,
  LexiconDefinition,
  LexiconEntry,
  PartOfSpeech,
} from "@/types/database";

const VALID_POS = new Set<string>([
  "n.",
  "prop.n.",
  "v.",
  "adv.",
  "adj.",
  "conj.",
  "postp.",
  "num.",
  "interj.",
  "clf.",
  "pref.",
  "suff.",
  "hon.",
  "part.",
  "dem.pron.",
  "interrog.pron.",
  "interrog.adv.",
  "pron.",
  "root",
]);

/**
 * RFC 4180 compliant CSV parser (handles quoted cells, embedded commas,
 * escaped quotes "", and CRLF/LF newlines).
 */
export function parseCsvRows(csvText: string): string[][] {
  const clean = csvText.replace(/^\uFEFF/, ""); // strip UTF-8 BOM
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === "\"" && next === "\"") {
        cell += "\"";
        i += 1;
      } else if (ch === "\"") {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === "\"") {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i += 1;
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

export function slugifyVreyan(headword: string): string {
  const trimmed = headword.trim().toLowerCase();
  if (trimmed.startsWith("-")) {
    return (
      "-" +
      trimmed
        .slice(1)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    );
  }
  if (trimmed.endsWith("-")) {
    return (
      trimmed
        .slice(0, -1)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") + "-"
    );
  }
  return trimmed.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function splitPipeDefinitions(
  raw: string,
  register?: string
): LexiconDefinition[] {
  const parts = raw
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.map((text, idx) => ({
    num: idx + 1,
    text,
    ...(register ? { register } : {}),
  }));
}

export function parseLexiconCsv(csvText: string): LexiconEntry[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const getCell = (row: string[], ...names: string[]): string => {
    for (const name of names) {
      const idx = headers.indexOf(name);
      if (idx >= 0 && idx < row.length) {
        const val = row[idx].trim();
        if (val.length > 0) return val;
      }
    }
    return "";
  };

  const entries: LexiconEntry[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const headword = getCell(row, "headword", "word", "vreyan");
    const headword_th = getCell(row, "headword_th", "word_th", "vreyan_th") || null;
    const definitionEn = getCell(
      row,
      "definition_en",
      "definition",
      "meaning",
      "english"
    );
    if (!headword || !definitionEn) continue;

    const rawSlug = getCell(row, "slug");
    const slug = rawSlug ? slugifyVreyan(rawSlug) : slugifyVreyan(headword);
    const ipa = getCell(row, "ipa") || "[]";
    const rawPos = getCell(row, "pos", "part_of_speech").toLowerCase();
    const normalizedPos = rawPos === "root." ? "root" : rawPos;
    const pos = (VALID_POS.has(normalizedPos) ? normalizedPos : "n.") as PartOfSpeech;
    const register = getCell(row, "register") || undefined;

    const definitions = splitPipeDefinitions(definitionEn, register);
    const definitionTh = getCell(row, "definition_th", "meaning_th", "thai");
    const definitions_th = definitionTh
      ? splitPipeDefinitions(definitionTh, register)
      : undefined;

    const literal =
      getCell(row, "literal_en", "literal", "lit_en", "lit") || null;
    const literal_th = getCell(row, "literal_th", "lit_th") || null;
    const origin = getCell(row, "origin", "lineage", "source_lang") || null;

    const etymology = getCell(row, "etymology_en", "etymology") || null;
    const etymology_th = getCell(row, "etymology_th") || null;

    const exVreyan = getCell(row, "example_vreyan", "example");
    const exGloss = getCell(row, "example_gloss", "gloss");
    const exEn = getCell(row, "example_en");
    const exTh = getCell(row, "example_th") || null;

    const example =
      exVreyan && exEn
        ? { vreyan: exVreyan, gloss: exGloss, en: exEn }
        : null;

    const seeAlsoRaw = getCell(row, "see_also");
    const see_also = seeAlsoRaw
      ? seeAlsoRaw
          .split(",")
          .map((s) => slugifyVreyan(s))
          .filter((s) => s.length > 0 && s !== slug)
      : [];

    const audio_url = getCell(row, "audio_url") || null;
    const tts_text = getCell(row, "tts_text", "pronounce", "say") || null;

    entries.push({
      id: `sheet-${slug}`,
      slug,
      headword,
      ...(headword_th ? { headword_th } : {}),
      ipa,
      pos,
      definitions,
      ...(definitions_th ? { definitions_th } : {}),
      ...(literal ? { literal } : {}),
      ...(literal_th ? { literal_th } : {}),
      ...(origin ? { origin } : {}),
      etymology,
      ...(etymology_th ? { etymology_th } : {}),
      example,
      ...(exTh ? { example_th: exTh } : {}),
      see_also,
      audio_url,
      ...(tts_text ? { tts_text } : {}),
    });
  }

  return entries.sort((a, b) =>
    a.headword.replace(/^-/, "").localeCompare(b.headword.replace(/^-/, ""))
  );
}

export function parseCharactersCsv(csvText: string): Character[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const getCell = (row: string[], name: string): string => {
    const idx = headers.indexOf(name);
    if (idx < 0 || idx >= row.length) return "";
    return row[idx].trim();
  };

  const characters: Character[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const name = getCell(row, "name");
    if (!name) continue;

    const rawSlug = getCell(row, "slug");
    const slug = rawSlug ? slugifyVreyan(rawSlug) : slugifyVreyan(name);
    const ipa = getCell(row, "ipa");
    const title = getCell(row, "title");
    const faction = getCell(row, "faction") || "Kingdom of Meres";
    const region = getCell(row, "region") || "Vofraynia";
    const summary = getCell(row, "summary") || `${name} — ${title}`;
    const portrait_url = getCell(row, "portrait_url") || null;
    const accent_color = getCell(row, "accent_color") || "#B83227";

    characters.push({
      id: `sheet-char-${slug}`,
      slug,
      name,
      vreyan_name: ipa ? `${name} ${ipa}` : name,
      title,
      faction,
      region,
      summary,
      portrait_url,
      accent_color,
    });
  }

  return characters;
}
