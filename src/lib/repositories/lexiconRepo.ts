import lexiconData from "@/data/lexicon.json";
import { enrichLexiconLinks } from "@/lib/lexicon/enrichLinks";
import { parseLexiconCsv } from "@/lib/sheets/csvParser";
import { isMockDataMode } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { LexiconEntry, PartOfSpeech } from "@/types/database";

const mockEntries = lexiconData as LexiconEntry[];

function getLexiconSheetUrl(): string | null {
  const url =
    process.env.GOOGLE_SHEET_LEXICON_CSV_URL ||
    process.env.NEXT_PUBLIC_GOOGLE_SHEET_LEXICON_CSV_URL;
  return url && url.trim().length > 0 ? url.trim() : null;
}

async function fetchLexiconFromGoogleSheet(
  csvUrl: string
): Promise<LexiconEntry[] | null> {
  try {
    const res = await fetch(csvUrl, { next: { revalidate: 60 } });
    if (!res.ok) {
      console.warn(
        `Google Sheet lexicon fetch returned HTTP ${res.status}; falling back to local lexicon.json.`
      );
      return null;
    }
    const csvText = await res.text();
    const parsed = parseLexiconCsv(csvText);
    return parsed.length > 0 ? parsed : null;
  } catch (err) {
    console.warn(
      "Google Sheet lexicon fetch failed; falling back to local lexicon.json.",
      err
    );
    return null;
  }
}

export async function getAllLexiconEntries(): Promise<LexiconEntry[]> {
  // 1. Live Google Sheet CSV (with 60s ISR caching + local JSON fallback)
  const sheetUrl = getLexiconSheetUrl();
  if (sheetUrl) {
    const sheetEntries = await fetchLexiconFromGoogleSheet(sheetUrl);
    if (sheetEntries) return enrichLexiconLinks(sheetEntries);
  }

  // 2. Local JSON fallback mode
  if (isMockDataMode()) {
    const sorted = [...mockEntries].sort((a, b) =>
      a.headword.replace(/^-/, "").localeCompare(b.headword.replace(/^-/, ""))
    );
    return enrichLexiconLinks(sorted);
  }

  // 3. Supabase database
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lexicon_entries")
    .select("*")
    .order("headword", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch lexicon_entries: ${error.message}`);
  }

  return enrichLexiconLinks((data ?? []) as LexiconEntry[]);
}

export async function getLexiconEntryBySlug(
  slug: string
): Promise<LexiconEntry | null> {
  const sheetUrl = getLexiconSheetUrl();
  if (sheetUrl) {
    const all = await getAllLexiconEntries();
    return all.find((entry) => entry.slug === slug) ?? null;
  }

  if (isMockDataMode()) {
    return mockEntries.find((entry) => entry.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lexicon_entries")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch lexicon entry "${slug}": ${error.message}`);
  }

  return (data as LexiconEntry | null) ?? null;
}

export async function getLexiconEntriesByPos(
  pos: PartOfSpeech
): Promise<LexiconEntry[]> {
  const sheetUrl = getLexiconSheetUrl();
  if (sheetUrl) {
    const all = await getAllLexiconEntries();
    return all.filter((entry) => entry.pos === pos);
  }

  if (isMockDataMode()) {
    return mockEntries.filter((entry) => entry.pos === pos);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lexicon_entries")
    .select("*")
    .eq("pos", pos)
    .order("headword", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch lexicon entries for pos "${pos}": ${error.message}`);
  }

  return (data ?? []) as LexiconEntry[];
}
