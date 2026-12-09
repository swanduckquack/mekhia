import locationsData from "@/data/locations.json";
import { isMockDataMode } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Location } from "@/types/database";

const mockLocations = locationsData as Location[];

export async function getAllLocations(): Promise<Location[]> {
  if (isMockDataMode()) {
    return [...mockLocations];
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("locations")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch locations: ${error.message}`);
  }

  return (data ?? []) as Location[];
}

export async function getLocationBySlug(slug: string): Promise<Location | null> {
  if (isMockDataMode()) {
    return mockLocations.find((l) => l.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("locations")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch location "${slug}": ${error.message}`);
  }

  return (data as Location | null) ?? null;
}
