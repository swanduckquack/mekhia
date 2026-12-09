import timelineData from "@/data/timeline.json";
import { isMockDataMode } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { TimelineEra } from "@/types/database";

const mockTimeline = timelineData as TimelineEra[];

export async function getAllTimelineEras(): Promise<TimelineEra[]> {
  if (isMockDataMode()) {
    return [...mockTimeline].sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("timeline_eras")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch timeline_eras: ${error.message}`);
  }

  return (data ?? []) as TimelineEra[];
}

export async function getTimelineEraBySlug(
  slug: string
): Promise<TimelineEra | null> {
  if (isMockDataMode()) {
    return mockTimeline.find((e) => e.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("timeline_eras")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch timeline era "${slug}": ${error.message}`);
  }

  return (data as TimelineEra | null) ?? null;
}
