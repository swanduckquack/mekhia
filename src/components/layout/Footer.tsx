import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-gold/15 bg-obsidian/90 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div>
          <p className="font-display text-xs tracking-[0.22em] text-gold-soft uppercase">
            Vreyan &amp; the Continent of Lausier
          </p>
          <p className="mt-1 text-xs text-parchment-muted">
            Archives of the Kingdom of Meres • Kudul Linguistic Lineage &amp; Mekhia Scriptorium
          </p>
        </div>
        <div className="flex items-center gap-5 text-xs uppercase tracking-[0.15em] text-parchment-muted">
          <Link href="/dictionary" className="hover:text-gold-soft transition-colors">
            Lexicon
          </Link>
          <Link href="/characters" className="hover:text-gold-soft transition-colors">
            Characters
          </Link>
          <Link href="/map" className="hover:text-gold-soft transition-colors">
            Map
          </Link>
          <Link href="/grammar" className="hover:text-gold-soft transition-colors">
            Grammar
          </Link>
        </div>
      </div>
    </footer>
  );
}
