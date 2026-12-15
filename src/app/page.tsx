import { getAllLexiconEntries } from "@/lib/repositories/lexiconRepo";
import { HomeSplash } from "@/components/home/HomeSplash";

export const revalidate = 60;

export default async function HomePage() {
  const entries = await getAllLexiconEntries();
  return <HomeSplash entryCount={entries.length} />;
}
