"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { useLocale } from "@/lib/i18n/LocaleContext";

type CardinalId = "center" | "N" | "E" | "S" | "W";

interface CardinalRealmLink {
  labelEn: string;
  labelTh: string;
  href: string;
}

interface CardinalPoint {
  id: CardinalId;
  angle: number;
  vreyan: string;
  ipa: string;
  labelEn: string;
  labelTh: string;
  realms: CardinalRealmLink[];
}

const CARDINALS: Record<CardinalId, CardinalPoint> = {
  center: {
    id: "center",
    angle: 0,
    vreyan: "Law Serr",
    ipa: "[lɔ.sɛ:r]",
    labelEn: "Lausier",
    labelTh: "ทวีปโลซิเอร์",
    realms: [
      { labelEn: "Vofraynia", labelTh: "โวเฟรย์เนีย", href: "/map" },
      { labelEn: "Afrana", labelTh: "อาฟรานา", href: "/map" },
      { labelEn: "Chestien", labelTh: "เชสไตน์", href: "/map" },
    ],
  },
  N: {
    id: "N",
    angle: 0,
    vreyan: "Dayl No",
    ipa: "[deɪ:l.noʊ]",
    labelEn: "North",
    labelTh: "ทิศเหนือ",
    realms: [
      { labelEn: "Brelzon Range", labelTh: "เทือกเขาเบรลซอน", href: "/map" },
      { labelEn: "Lebbrel", labelTh: "เลบเบรล", href: "/map" },
    ],
  },
  E: {
    id: "E",
    angle: 90,
    vreyan: "Brin",
    ipa: "[bɾin]",
    labelEn: "East",
    labelTh: "ทิศตะวันออก",
    realms: [
      { labelEn: "Afrana", labelTh: "อาฟรานา", href: "/map" },
      { labelEn: "Chestien", labelTh: "เชสไตน์", href: "/map" },
    ],
  },
  S: {
    id: "S",
    angle: 180,
    vreyan: "Ra Iz",
    ipa: "[ɾɑ.i:z]",
    labelEn: "South",
    labelTh: "ทิศใต้",
    realms: [
      { labelEn: "Alnarian Sea", labelTh: "ทะเลอัลนาเรียน", href: "/map" },
      { labelEn: "Hallinhead", labelTh: "ฮัลลินเฮด", href: "/map" },
    ],
  },
  W: {
    id: "W",
    angle: 270,
    vreyan: "Dia",
    ipa: "[diɑ:]",
    labelEn: "West",
    labelTh: "ทิศตะวันตก",
    realms: [
      { labelEn: "Vofraynia", labelTh: "โวเฟรย์เนีย", href: "/map" },
      { labelEn: "Haranford", labelTh: "ฮารันฟอร์ด", href: "/map" },
      { labelEn: "Deshan", labelTh: "เดชาน", href: "/map" },
    ],
  },
};

function shortestAngle(current: number, target: number): number {
  const diff = ((((target - current) % 360) + 540) % 360) - 180;
  return current + diff;
}

export function LausierCompassPlate() {
  const { locale } = useLocale();
  const isTh = locale === "th";
  const dialRef = useRef<HTMLDivElement | null>(null);
  const needleLayerRef = useRef<HTMLDivElement | null>(null);

  const [selected, setSelected] = useState<CardinalId>("center");
  const [displayBearing, setDisplayBearing] = useState<number>(0);

  // Underdamped magnetic spring physics state (real inertia, overshoot, and wavering)
  const angleRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const targetRef = useRef<number>(0);
  const lastDisplayedRef = useRef<number>(0);

  const active = CARDINALS[selected];

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let frameId = 0;
    let lastTime = performance.now();

    // Tuned for a magnetic compass needle on a jewel bearing:
    // gentle magnetic pull + low damping -> carries momentum & wavers 2-3 times before settling
    const STIFFNESS = 26;
    const DAMPING = 2.75;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (reducedMotion) {
        angleRef.current = targetRef.current;
        velocityRef.current = 0;
      } else {
        const displacement = targetRef.current - angleRef.current;
        const accel = STIFFNESS * displacement - DAMPING * velocityRef.current;
        velocityRef.current += accel * dt;
        angleRef.current += velocityRef.current * dt;
      }

      // Subtle living magnetic micro-shimmer when nearly settled
      const shimmer = reducedMotion
        ? 0
        : Math.sin(now * 0.0022) * 0.4 + Math.sin(now * 0.0051) * 0.2;
      const visualAngle = angleRef.current + shimmer;

      if (needleLayerRef.current) {
        needleLayerRef.current.style.transform = `rotate(${visualAngle.toFixed(2)}deg)`;
      }

      const rounded = Math.round(((angleRef.current % 360) + 360) % 360) % 360;
      if (rounded !== lastDisplayedRef.current) {
        lastDisplayedRef.current = rounded;
        setDisplayBearing(rounded);
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const aimToward = (deg: number) => {
    targetRef.current = shortestAngle(angleRef.current, deg);
  };

  const aimFromClientPoint = (clientX: number, clientY: number) => {
    const dial = dialRef.current;
    if (!dial) return;
    const rect = dial.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const targetDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    aimToward(targetDeg);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    aimFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    aimToward(active.angle);
  };

  const handleSelect = (id: CardinalId) => {
    setSelected(id);
    // Give a tiny physical nudge when switching to the same or opposite bearing
    aimToward(CARDINALS[id].angle);
  };

  return (
    <div className="relative flex min-h-[380px] flex-1 flex-col items-center justify-center overflow-hidden border border-ink/30 bg-forest-deep p-6 text-bone sm:min-h-[480px] sm:p-10">
      {/* Subtle Celestial Starfield Dots */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        fill="none"
      >
        <circle cx="42" cy="54" r="1.2" fill="#EFE8D8" />
        <circle cx="96" cy="34" r="0.8" fill="#C49A5C" />
        <circle cx="344" cy="68" r="1.4" fill="#EFE8D8" />
        <circle cx="312" cy="38" r="0.9" fill="#C49A5C" />
        <circle cx="58" cy="342" r="1.1" fill="#EFE8D8" />
        <circle cx="360" cy="322" r="1.3" fill="#EFE8D8" />
        <circle cx="328" cy="364" r="0.8" fill="#C49A5C" />
        <circle cx="28" cy="196" r="0.9" fill="#C49A5C" />
        <circle cx="372" cy="188" r="1" fill="#EFE8D8" />
      </svg>

      {/* Corner Registration Marks */}
      <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-bone/40" />
      <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-bone/40" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-bone/40" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-bone/40" />

      {/* Top Strip: Live Bearing + Atlas Quick Link */}
      <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
        <span className="text-brass-soft">
          {String(displayBearing).padStart(3, "0")}&deg;
        </span>
        <Link
          href="/map"
          className="inline-flex items-center gap-1 border border-bone/25 bg-bone/5 px-2.5 py-0.5 text-bone/85 transition-colors hover:border-vermilion hover:bg-vermilion hover:text-bone"
        >
          <span>{isTh ? "แผนที่" : "ATLAS"}</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Interactive Astrolabe Compass Rose */}
      <div className="relative my-6 flex items-center justify-center">
        {/* Clickable Cardinal Buttons using distinct Mekhia abugida initial syllables (Day, Bi, Ra, Di) */}
        <button
          type="button"
          onClick={() => handleSelect("N")}
          className={`absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center justify-center p-2 -m-2 sm:p-0 sm:m-0 transition-all ${
            selected === "N"
              ? "scale-110 text-vermilion"
              : "text-bone/65 hover:text-bone"
          }`}
          title="North — Dayl No"
          aria-label="North — Dayl No"
        >
          <MekhiaScript text="Day" ipa="[deɪ:]" size="sm" />
          <span
            className={`mt-0.5 h-1.5 w-1.5 rotate-45 transition-opacity ${
              selected === "N" ? "bg-vermilion opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => handleSelect("E")}
          className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-7 sm:translate-x-9 z-20 flex flex-col items-center justify-center p-2 -m-2 sm:p-0 sm:m-0 transition-all ${
            selected === "E"
              ? "scale-110 text-vermilion"
              : "text-bone/65 hover:text-bone"
          }`}
          title="East — Brin"
          aria-label="East — Brin"
        >
          <MekhiaScript text="Bi" ipa="[bi]" size="sm" />
          <span
            className={`mt-0.5 h-1.5 w-1.5 rotate-45 transition-opacity ${
              selected === "E" ? "bg-vermilion opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => handleSelect("S")}
          className={`absolute -bottom-7 sm:-bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center justify-center p-2 -m-2 sm:p-0 sm:m-0 transition-all ${
            selected === "S"
              ? "scale-110 text-vermilion"
              : "text-bone/65 hover:text-bone"
          }`}
          title="South — Ra Iz"
          aria-label="South — Ra Iz"
        >
          <MekhiaScript text="Ra" ipa="[ɾɑ]" size="sm" />
          <span
            className={`mt-0.5 h-1.5 w-1.5 rotate-45 transition-opacity ${
              selected === "S" ? "bg-vermilion opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => handleSelect("W")}
          className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-7 sm:-translate-x-9 z-20 flex flex-col items-center justify-center p-2 -m-2 sm:p-0 sm:m-0 transition-all ${
            selected === "W"
              ? "scale-110 text-vermilion"
              : "text-bone/65 hover:text-bone"
          }`}
          title="West — Dia"
          aria-label="West — Dia"
        >
          <MekhiaScript text="Di" ipa="[di]" size="sm" />
          <span
            className={`mt-0.5 h-1.5 w-1.5 rotate-45 transition-opacity ${
              selected === "W" ? "bg-vermilion opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Compass Dial Container */}
        <div
          ref={dialRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={() => handleSelect("center")}
          className="relative h-44 w-44 cursor-crosshair touch-none sm:h-56 sm:w-56"
          role="img"
          aria-label="Interactive compass of Lausier"
        >
          {/* Static Compass Rose SVG */}
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full text-bone"
            fill="none"
          >
            <circle
              cx="120"
              cy="120"
              r="102"
              stroke="currentColor"
              strokeOpacity="0.32"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="78"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            {Array.from({ length: 16 }).map((_, i) => {
              const rad = (i * 22.5 * Math.PI) / 180;
              const r1 = i % 4 === 0 ? 88 : 95;
              const r2 = 102;
              return (
                <line
                  key={i}
                  x1={120 + Math.cos(rad) * r1}
                  y1={120 + Math.sin(rad) * r1}
                  x2={120 + Math.cos(rad) * r2}
                  y2={120 + Math.sin(rad) * r2}
                  stroke="currentColor"
                  strokeOpacity={i % 4 === 0 ? "0.7" : "0.3"}
                  strokeWidth={i % 4 === 0 ? "1.3" : "0.8"}
                />
              );
            })}
            <line
              x1="18"
              y1="120"
              x2="222"
              y2="120"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            <line
              x1="120"
              y1="18"
              x2="120"
              y2="222"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            <polygon
              points="120,30 134,106 210,120 134,134 120,210 106,134 30,120 106,106"
              stroke="#EFE8D8"
              strokeOpacity="0.7"
              strokeWidth="1.2"
            />
          </svg>

          {/* Physics-Driven Magnetic Needle Layer */}
          <div
            ref={needleLayerRef}
            className="pointer-events-none absolute inset-0 will-change-transform"
            style={{ transformOrigin: "50% 50%" }}
          >
            <svg viewBox="0 0 240 240" className="h-full w-full" fill="none">
              <polygon
                points="120,34 128,120 120,108 112,120"
                fill="#9E2B25"
              />
              <polygon
                points="120,206 126,120 120,132 114,120"
                fill="#EFE8D8"
                fillOpacity="0.55"
              />
            </svg>
          </div>

          {/* Center Pivot Seal */}
          <svg
            viewBox="0 0 240 240"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            <rect
              x="108"
              y="108"
              width="24"
              height="24"
              transform="rotate(45 120 120)"
              fill="#183024"
              stroke="#EFE8D8"
              strokeWidth="1.2"
            />
            <circle cx="120" cy="120" r="4" fill="#9E2B25" />
          </svg>
        </div>
      </div>

      {/* Clickable Cardinal Realm Navigator */}
      <div className="flex w-full flex-col items-center border-t border-bone/15 pt-4 text-center">
        <div className="text-bone">
          <MekhiaScript text={active.vreyan} ipa={active.ipa} size="md" />
        </div>
        <p className="font-editorial mt-1.5 text-lg font-semibold text-bone">
          {active.vreyan}{" "}
          <span className="font-normal italic text-bone/70">
            — {isTh ? active.labelTh : active.labelEn}
          </span>
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {active.realms.map((realm) => (
            <Link
              key={realm.labelEn}
              href={realm.href}
              className="group inline-flex items-center gap-1 border border-bone/25 bg-bone/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-brass-soft transition-colors hover:border-vermilion hover:bg-vermilion hover:text-bone"
            >
              <span>{isTh ? realm.labelTh : realm.labelEn}</span>
              <ArrowUpRight className="h-3 w-3 opacity-75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
