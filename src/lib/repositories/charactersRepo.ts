import charactersData from "@/data/characters.json";
import { parseCharactersCsv } from "@/lib/sheets/csvParser";
import { isMockDataMode } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Character } from "@/types/database";

const mockCharacters = charactersData as Character[];

function getCharactersSheetUrl(): string | null {
  const url =
    process.env.GOOGLE_SHEET_CHARACTERS_CSV_URL ||
    process.env.NEXT_PUBLIC_GOOGLE_SHEET_CHARACTERS_CSV_URL;
  return url && url.trim().length > 0 ? url.trim() : null;
}

async function fetchCharactersFromGoogleSheet(
  csvUrl: string
): Promise<Character[] | null> {
  try {
    const res = await fetch(csvUrl, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const csvText = await res.text();
    const parsed = parseCharactersCsv(csvText);
    return parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export async function getAllCharacters(): Promise<Character[]> {
  const sheetUrl = getCharactersSheetUrl();
  if (sheetUrl) {
    const sheetChars = await fetchCharactersFromGoogleSheet(sheetUrl);
    if (sheetChars) return sheetChars;
  }

  if (isMockDataMode()) {
    return [...mockCharacters];
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch characters: ${error.message}`);
  }

  return (data ?? []) as Character[];
}

export async function getCharacterBySlug(
  slug: string
): Promise<Character | null> {
  const sheetUrl = getCharactersSheetUrl();
  if (sheetUrl) {
    const all = await getAllCharacters();
    return all.find((c) => c.slug === slug) ?? null;
  }

  if (isMockDataMode()) {
    return mockCharacters.find((c) => c.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch character "${slug}": ${error.message}`);
  }

  return (data as Character | null) ?? null;
}
