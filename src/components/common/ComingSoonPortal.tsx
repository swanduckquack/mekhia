import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Clock } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";

interface ComingSoonPortalProps {
  title: string;
  vreyanTitle: string;
  subtitle: string;
  description: string;
  plannedHighlights: string[];
}

export function ComingSoonPortal({
  title,
  vreyanTitle,
  subtitle,
  description,
  plannedHighlights,
}: ComingSoonPortalProps) {
  return (
    <section className="relative flex min-h-[calc(100vh-11rem)] items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.08)_0%,transparent_60%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-gold/25 bg-obsidian-panel/90 p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-celestial/30 bg-celestial/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-celestial-soft">
          <Clock className="h-3.5 w-3.5" />
          <span>Coming Soon &bull; Archive Under Transcription</span>
        </div>

        <div className="mt-7 flex justify-center text-gold">
          <MekhiaScript text={vreyanTitle} size="lg" />
        </div>

        <h1 className="font-display mt-4 text-3xl font-bold tracking-[0.18em] text-parchment sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 font-display text-xs uppercase tracking-[0.22em] text-celestial">
          {subtitle}
        </p>

        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-parchment-muted sm:text-base">
          {description}
        </p>

        <div className="mt-7 rounded-xl border border-white/10 bg-obsidian/70 p-5 text-left">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold-soft">
            In Preparation
          </p>
          <ul className="mt-3 space-y-2 text-sm text-parchment-muted">
            {plannedHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dictionary"
            className="inline-flex items-center gap-2 rounded-lg border border-gold/60 bg-gold/15 px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft transition-colors hover:bg-gold/25 hover:text-parchment"
          >
            <BookOpen className="h-4 w-4" />
            <span>Explore the Lexicon</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-obsidian px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.18em] text-parchment-muted transition-colors hover:border-celestial/50 hover:text-parchment"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
