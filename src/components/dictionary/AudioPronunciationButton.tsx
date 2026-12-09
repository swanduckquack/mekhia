"use client";

import React, { useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";

interface AudioPronunciationButtonProps {
  audioUrl: string | null;
  headword: string;
}

export function AudioPronunciationButton({
  audioUrl,
  headword,
}: AudioPronunciationButtonProps) {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const isDisabled = !audioUrl;

  const handleClick = () => {
    if (isDisabled || !audioUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => setIsPlaying(false);
    }
    setIsPlaying(true);
    audioRef.current.play().catch(() => setIsPlaying(false));
  };

  return (
    <div className="group relative inline-flex">
      <button
        type="button"
        onClick={handleClick}
        aria-disabled={isDisabled ? "true" : undefined}
        aria-label={
          isDisabled
            ? `${copy.dictionary.audioSoon} (${headword})`
            : `${copy.dictionary.listen} ${headword}`
        }
        title={isDisabled ? copy.dictionary.audioSoon : `${copy.dictionary.listen}: ${headword}`}
        className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
          isDisabled
            ? "cursor-not-allowed border-ink/15 bg-paper/60 text-ink-muted/60"
            : isPlaying
            ? "border-vermilion bg-vermilion text-bone"
            : "border-ink bg-bone text-ink hover:bg-ink hover:text-bone"
        }`}
      >
        <Volume2 className="h-3.5 w-3.5" />
        <span>{isPlaying ? "..." : copy.dictionary.listen}</span>
      </button>

      {isDisabled && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap bg-ink px-2.5 py-1 font-mono text-[10px] text-bone opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
        >
          {copy.dictionary.audioSoon}
        </span>
      )}
    </div>
  );
}
