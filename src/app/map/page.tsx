import { AtlasClient } from "@/components/map/AtlasClient";
import { getAllLexiconEntries } from "@/lib/repositories/lexiconRepo";
import { getAllLocations } from "@/lib/repositories/locationsRepo";

export const metadata = {
  title: "Atlas of Lausier | The Lausier Compendium",
};

export const revalidate = 60;

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export default async function WorldMapPage() {
  const [locations, entries] = await Promise.all([
    getAllLocations(),
    getAllLexiconEntries(),
  ]);

  // Match each location's Vreyan headword to a live dictionary slug if present
  const headwordToSlug = new Map<string, string>();
  for (const entry of entries) {
    headwordToSlug.set(normalizeKey(entry.headword), entry.slug);
  }

  const lexiconLinks: Record<string, string> = {};
  for (const loc of locations) {
    const headword = loc.vreyan_name.replace(/\s*\[[^\]]+\]\s*$/, "").trim();
    const matched = headwordToSlug.get(normalizeKey(headword));
    if (matched) {
      lexiconLinks[loc.slug] = matched;
    }
  }

  return <AtlasClient locations={locations} lexiconLinks={lexiconLinks} />;
}
