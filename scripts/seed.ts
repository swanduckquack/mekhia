import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Error: Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment before running scripts/seed.ts."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

function loadJson<T>(relativePath: string): T[] {
  const fullPath = resolve(process.cwd(), relativePath);
  const raw = readFileSync(fullPath, "utf-8");
  return JSON.parse(raw) as T[];
}

async function seedTable(table: string, filePath: string) {
  const rows = loadJson<Record<string, unknown>>(filePath);
  if (rows.length === 0) {
    console.log(`Skipping ${table}: no rows in ${filePath}`);
    return;
  }

  const { error } = await supabase
    .from(table)
    .upsert(rows, { onConflict: "slug" });

  if (error) {
    throw new Error(`Failed to upsert ${table}: ${error.message}`);
  }

  console.log(`Synced ${rows.length} rows into "${table}" from ${filePath}`);
}

async function main() {
  console.log("Seeding Vreyan & Lausier datasets into Supabase...");
  await seedTable("lexicon_entries", "src/data/lexicon.json");
  await seedTable("characters", "src/data/characters.json");
  await seedTable("locations", "src/data/locations.json");
  await seedTable("timeline_eras", "src/data/timeline.json");
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
