"use client";

import React, { useRef, useState } from "react";
import { Volume2 } from "lucide-react";

interface AudioPronunciationButtonProps {
  audioUrl: string | null;
  headword: string;
}

export function AudioPronunciationButton({
  audioUrl,
  headword,
}: AudioPronunciationButtonProps) {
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
            ? `Audio recording coming soon for ${headword}`
            : `Play pronunciation for ${headword}`
        }
        title={isDisabled ? "Audio recording coming soon" : `Listen to ${headword}`}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
          isDisabled
            ? "cursor-not-allowed border-white/10 bg-white/[0.03] text-parchment-muted/60"
            : isPlaying
            ? "border-gold bg-gold/20 text-gold-soft"
            : "border-gold/35 bg-gold/10 text-gold-soft hover:border-gold hover:bg-gold/20"
        }`}
      >
        <Volume2 className="h-3.5 w-3.5" />
        <span>{isPlaying ? "Playing..." : "Listen"}</span>
      </button>

      {isDisabled && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-gold/25 bg-obsidian px-2.5 py-1 text-[11px] text-parchment opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
        >
          Audio recording coming soon
        </span>
      )}
    </div>
  );
}
