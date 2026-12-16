"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { getUiCopy } from "@/lib/i18n/ui";
import { synthesizeVreyanIpaBlobUrl } from "@/lib/audio/espeakPlayer";

interface AudioPronunciationButtonProps {
  audioUrl: string | null;
  headword: string;
  ipa?: string;
  /** Compact variant for dark flashcard plates */
  variant?: "light" | "dark";
}

function hasUsableIpa(ipa?: string): boolean {
  if (!ipa) return false;
  const cleaned = ipa.replace(/[\[\]/\s]/g, "");
  return cleaned.length > 0;
}

export function AudioPronunciationButton({
  audioUrl,
  headword,
  ipa,
  variant = "light",
}: AudioPronunciationButtonProps) {
  const { locale } = useLocale();
  const isTh = locale === "th";
  const copy = getUiCopy(locale);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "playing" | "error">(
    "idle"
  );

  const canPlay = Boolean(audioUrl) || hasUsableIpa(ipa);

  // Stop playback if word changes
  useEffect(() => {
    setStatus("idle");
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [headword, ipa, audioUrl]);

  const playUrl = (src: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(src);
    audioRef.current = audio;
    audio.onended = () => setStatus("idle");
    audio.onerror = () => setStatus("error");
    setStatus("playing");
    audio.play().catch(() => setStatus("error"));
  };

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canPlay || status === "loading") return;

    // 1. Custom human recording URL from Google Sheets takes priority
    if (audioUrl) {
      playUrl(audioUrl);
      return;
    }

    if (!ipa) return;

    // 2. Client-side literal-IPA synthesis via eSpeak (zero API keys, instant cache)
    setStatus("loading");
    try {
      const blobUrl = await synthesizeVreyanIpaBlobUrl(ipa);
      if (!blobUrl) {
        setStatus("error");
        return;
      }
      playUrl(blobUrl);
    } catch {
      setStatus("error");
    }
  };

  const isDark = variant === "dark";
  const buttonStyle = !canPlay
    ? "cursor-not-allowed border-ink/15 bg-paper/60 text-ink-muted/60"
    : status === "playing"
    ? "border-vermilion bg-vermilion text-bone"
    : isDark
    ? "border-bone/30 bg-transparent text-bone hover:border-bone hover:bg-bone hover:text-ink"
    : "border-ink bg-bone text-ink hover:bg-ink hover:text-bone";

  const statusText =
    status === "loading"
      ? "..."
      : status === "playing"
      ? isTh
        ? "กำลังเล่น"
        : "Playing"
      : copy.dictionary.listen;

  return (
    <div className="group relative inline-flex">
      <button
        type="button"
        onClick={handleClick}
        aria-disabled={!canPlay ? "true" : undefined}
        aria-label={
          !canPlay
            ? `${copy.dictionary.audioSoon} (${headword})`
            : `${copy.dictionary.listen} ${headword}`
        }
        title={!canPlay ? copy.dictionary.audioSoon : `${copy.dictionary.listen}: ${headword}`}
        className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${buttonStyle}`}
      >
        {status === "loading" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Volume2 className="h-3.5 w-3.5" />
        )}
        <span>{statusText}</span>
      </button>
    </div>
  );
}
