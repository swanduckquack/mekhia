import lexiconData from "@/data/lexicon.json";
import { enrichLexiconLinks } from "@/lib/lexicon/enrichLinks";
import { parseLexiconCsv } from "@/lib/sheets/csvParser";
import { isMockDataMode } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { LexiconEntry, PartOfSpeech } from "@/types/database";

const mockEntries = lexiconData as LexiconEntry[];

// Module-level Stale-While-Revalidate cache so tab switches are instant (0ms)
// while still syncing fresh Google Sheets edits in the background.
const CACHE_TTL_MS = process.env.NODE_ENV === "development" ? 30_000 : 60_000;
let cachedEntries: LexiconEntry[] | null = null;
let cachedAt = 0;
let inFlightRefresh: Promise<LexiconEntry[] | null> | null = null;
let cachedMockEntries: LexiconEntry[] | null = null;

function getLexiconSheetUrl(): string | null {
  const url =
    process.env.GOOGLE_SHEET_LEXICON_CSV_URL ||
    process.env.NEXT_PUBLIC_GOOGLE_SHEET_LEXICON_CSV_URL;
  return url && url.trim().length > 0 ? url.trim() : null;
}

function getEnrichedMockEntries(): LexiconEntry[] {
  if (!cachedMockEntries) {
    const sorted = [...mockEntries].sort((a, b) =>
      a.headword.replace(/^-/, "").localeCompare(b.headword.replace(/^-/, ""))
    );
    cachedMockEntries = enrichLexiconLinks(sorted);
  }
  return cachedMockEntries;
}

async function fetchLexiconFromGoogleSheet(
  csvUrl: string
): Promise<LexiconEntry[] | null> {
  try {
    const res = await fetch(csvUrl, {
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.warn(
        `[Lexicon] Google Sheet returned HTTP ${res.status}; falling back to local lexicon.json.`
      );
      return null;
    }
    const csvText = await res.text();
    if (
      csvText.trimStart().startsWith("<!DOCTYPE") ||
      csvText.trimStart().startsWith("<html")
    ) {
      console.warn(
        "[Lexicon] Google Sheet URL returned HTML instead of CSV (check Publish to Web -> CSV); falling back to local lexicon.json."
      );
      return null;
    }
    const parsed = parseLexiconCsv(csvText);
    if (parsed.length === 0) {
      console.warn(
        "[Lexicon] Google Sheet CSV parsed 0 entries (check header row: headword, definition_en); falling back to local lexicon.json."
      );
      return null;
    }
    const enriched = enrichLexiconLinks(parsed);
    cachedEntries = enriched;
    cachedAt = Date.now();
    return enriched;
  } catch (err) {
    console.warn(
      "[Lexicon] Google Sheet fetch failed; falling back to local lexicon.json.",
      err
    );
    return null;
  }
}

function triggerBackgroundRefresh(csvUrl: string): Promise<LexiconEntry[] | null> {
  if (!inFlightRefresh) {
    inFlightRefresh = fetchLexiconFromGoogleSheet(csvUrl).finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}

export async function getAllLexiconEntries(): Promise<LexiconEntry[]> {
  // 1. Live Google Sheet CSV with Stale-While-Revalidate in-memory cache
  const sheetUrl = getLexiconSheetUrl();
  if (sheetUrl) {
    const now = Date.now();
    if (cachedEntries) {
      // Serve cached entries immediately (0ms); refresh in background if stale
      if (now - cachedAt > CACHE_TTL_MS) {
        void triggerBackgroundRefresh(sheetUrl);
      }
      return cachedEntries;
    }

    const fresh = await triggerBackgroundRefresh(sheetUrl);
    if (fresh) return fresh;
  }

  // 2. Local JSON fallback mode (memoized)
  if (isMockDataMode()) {
    return getEnrichedMockEntries();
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
    return getEnrichedMockEntries().find((entry) => entry.slug === slug) ?? null;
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
    return getEnrichedMockEntries().filter((entry) => entry.pos === pos);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lexicon_entries")
    .select("*")
    .eq("pos", pos)
    .order("headword", { ascending: true });

  if (error) {
    throw new Error(
      `Failed to fetch lexicon entries for pos "${pos}": ${error.message}`
    );
  }

  return (data ?? []) as LexiconEntry[];
}
