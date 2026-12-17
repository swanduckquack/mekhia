"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Crosshair,
  Layers,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import {
  BrassCornerBrackets,
  ScrollRoller,
  WaxSealMark,
} from "@/components/common/VintageCraft";
import { useLocale } from "@/lib/i18n/LocaleContext";
import type { Location } from "@/types/database";

interface AtlasClientProps {
  locations: Location[];
  /** Map of location.slug -> matching dictionary entry slug */
  lexiconLinks: Record<string, string>;
}

type CategoryFilter = "all" | "realms" | "landmarks" | "waters";
type BorderEra = "634ap" | "pre-partition";

interface LocationThMeta {
  name: string;
  region: string;
  description: string;
}

const LOCATION_TH: Record<string, LocationThMeta> = {
  lausier: {
    name: "โลซิเอร์",
    region: "ทวีปทางใต้",
    description:
      "ทวีปทางใต้ที่เป็นเอกภาพภายใต้จักรวรรดิเมเรส (L.E. 0–526) ก่อนเกิดมหาสงครามไตรมงกุฎและสนธิสัญญาสันติภาพโลซีรอน",
  },
  vofraynia: {
    name: "โวเฟรย์เนีย",
    region: "โลซิเอร์ตะวันตก",
    description:
      "ราชอาณาจักรทางตะวันตกใต้ราชวงศ์เมเรส ติดช่องแคบเดชานและควบคุมเส้นทางการค้าทางทะเลหลักของทวีป",
  },
  afrana: {
    name: "อาฟรานา",
    region: "โลซิเอร์ตอนกลางและตะวันออก",
    description:
      "ดินแดนที่ราบลุ่มแม่น้ำอันอุดมสมบูรณ์และผู้สืบทอดใจกลางจักรวรรดิเมเรสเดิม ปกครองด้วยระบบเสียงเสรี",
  },
  chestien: {
    name: "เชสไตน์",
    region: "โลซิเอร์ตอนเหนือ",
    description:
      "อาณาจักรภูเขาทางตอนเหนือภายใต้ราชวงศ์เควนิล ป้อมปราการธรรมชาติและศูนย์กลางวิทยาศาสตร์และนวัตกรรมของโลซิเอร์",
  },
  deshan: {
    name: "เดชาน",
    region: "ฟากตะวันตกของช่องแคบเดชาน",
    description:
      "มหาอำนาจทางทะเลทางตะวันตกของโลซิเอร์ พันธมิตรทางการค้าในปี L.E. 325 ที่จุดชนวนการปฏิวัติอุตสาหกรรมทั่วทวีป",
  },
  lebbrel: {
    name: "เลบเบรล",
    region: "ทวีปเหนือ",
    description: "ทวีปทางตอนเหนือถัดจากแนวพรมแดนเทือกเขาด้านเหนือของโลซิเอร์",
  },
  brelzon: {
    name: "เทือกเขาเบรลซอน",
    region: "ที่ราบสูงตอนเหนือ",
    description: "แนวเทือกเขาสูงชันที่ทอดยาวพาดผ่านที่ราบสูงตอนเหนือของโลซิเอร์",
  },
  "alnarian-sea": {
    name: "ทะเลอัลนาเรียน",
    region: "น่านน้ำใต้",
    description:
      "ผืนทะเลกว้างทางตอนใต้ที่ชาวโลซีรอนกลุ่มแรกอพยพข้ามมาเมื่อราว 2,000 ปีก่อนศักราชโลซิเอร์",
  },
};

const CATEGORY_LABELS: Record<string, { en: string; th: string }> = {
  Nation: { en: "Nation", th: "ประเทศ" },
  Continent: { en: "Continent", th: "ทวีป" },
  Landmark: { en: "Landmark", th: "ภูมิประเทศสำคัญ" },
  Island: { en: "Island", th: "เกาะ" },
  Sea: { en: "Sea", th: "ทะเล" },
};

function parseVreyanName(raw: string): { headword: string; ipa?: string } {
  const match = raw.match(/^(.*?)\s*(\[[^\]]+\])\s*$/);
  if (match) {
    return { headword: match[1].trim(), ipa: match[2].trim() };
  }
  return { headword: raw.trim() };
}

function formatGeoCoord(coords: { x: number; y: number } | null): string {
  if (!coords) return "—";
  const latDeg = Math.round(22 + coords.y * 0.24);
  const latMin = Math.round((coords.y * 13) % 60);
  const lonVal = Math.round((coords.x - 50) * 0.44);
  const lonDir = lonVal < 0 ? "W" : "E";
  const lonMin = Math.round((coords.x * 17) % 60);
  return `${latDeg}°${String(latMin).padStart(2, "0")}'S · ${String(
    Math.abs(lonVal)
  ).padStart(2, "0")}°${String(lonMin).padStart(2, "0")}'${lonDir}`;
}

const POST_PARTITION_SLUGS = new Set(["vofraynia", "afrana", "chestien"]);
const PRE_PARTITION_ONLY_SLUGS = new Set(["lausier"]);

function matchesCategoryFilter(
  category: string,
  filter: CategoryFilter
): boolean {
  if (filter === "all") return true;
  if (filter === "realms")
    return category === "Nation" || category === "Continent";
  if (filter === "landmarks") return category === "Landmark";
  if (filter === "waters") return category === "Island" || category === "Sea";
  return true;
}

const VIEW_W = 1000;
const VIEW_H = 700;
const MIN_ZOOM = 0.85;
const MAX_ZOOM = 2.8;

interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

function clampCamera(cam: CameraState): CameraState {
  const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.zoom));
  const maxPanX = Math.max(120, ((zoom - 1) * VIEW_W) / 2 + 160);
  const maxPanY = Math.max(90, ((zoom - 1) * VIEW_H) / 2 + 120);
  return {
    zoom,
    x: Math.max(-maxPanX, Math.min(maxPanX, cam.x)),
    y: Math.max(-maxPanY, Math.min(maxPanY, cam.y)),
  };
}

export function AtlasClient({ locations, lexiconLinks }: AtlasClientProps) {
  const { locale } = useLocale();
  const isTh = locale === "th";
  const prefersReducedMotion = useReducedMotion();

  const [selectedSlug, setSelectedSlug] = useState<string>(
    locations.find((l) => l.slug === "vofraynia")?.slug ??
      locations[0]?.slug ??
      ""
  );
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [era, setEra] = useState<BorderEra>("634ap");
  const [isDragging, setIsDragging] = useState(false);

  // Refs for zero-rerender 60fps camera physics
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldGroupRef = useRef<SVGGElement | null>(null);
  const zoomReadoutRef = useRef<HTMLSpanElement | null>(null);

  const currentCamRef = useRef<CameraState>({ x: 0, y: 0, zoom: 1 });
  const targetCamRef = useRef<CameraState>({ x: 0, y: 0, zoom: 1 });
  const velocityRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });
  const isDraggingRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    lastClientX: number;
    lastClientY: number;
    lastTime: number;
    moved: boolean;
  } | null>(null);

  // Multi-touch pinch-to-zoom state for mobile/tablet touchscreens
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const pinchRef = useRef<{
    lastDist: number;
    lastMidX: number;
    lastMidY: number;
  } | null>(null);

  const eraLocations = useMemo(() => {
    if (era === "634ap") {
      return locations.filter((loc) => !PRE_PARTITION_ONLY_SLUGS.has(loc.slug));
    }
    return locations.filter((loc) => !POST_PARTITION_SLUGS.has(loc.slug));
  }, [locations, era]);

  const filteredLocations = useMemo(
    () =>
      eraLocations.filter((loc) => matchesCategoryFilter(loc.category, filter)),
    [eraLocations, filter]
  );

  const selectedLocation = useMemo(
    () =>
      eraLocations.find((l) => l.slug === selectedSlug) ??
      (era === "pre-partition"
        ? eraLocations.find((l) => l.slug === "lausier")
        : eraLocations.find((l) => l.slug === "vofraynia")) ??
      eraLocations[0] ??
      null,
    [eraLocations, selectedSlug, era]
  );

  const applyCameraToDom = useCallback((cam: CameraState) => {
    if (worldGroupRef.current) {
      worldGroupRef.current.setAttribute(
        "transform",
        `translate(${(VIEW_W / 2 + cam.x).toFixed(2)} ${(
          VIEW_H / 2 +
          cam.y
        ).toFixed(2)}) scale(${cam.zoom.toFixed(4)}) translate(${-VIEW_W / 2} ${
          -VIEW_H / 2
        })`
      );
    }
    if (viewportRef.current) {
      // Counter-scale pins gently so labels stay sharp & readable at high zoom
      const invScale = 1 / Math.pow(cam.zoom, 0.62);
      viewportRef.current.style.setProperty(
        "--pin-scale",
        invScale.toFixed(4)
      );
    }
    if (zoomReadoutRef.current) {
      zoomReadoutRef.current.textContent = `${Math.round(cam.zoom * 100)}%`;
    }
  }, []);

  const ensureAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const cur = currentCamRef.current;
      const tgt = targetCamRef.current;

      // Apply subtle drag coasting inertia when released
      if (!isDraggingRef.current) {
        const speed = Math.hypot(velocityRef.current.vx, velocityRef.current.vy);
        if (speed > 2) {
          const nextTarget = clampCamera({
            x: tgt.x + velocityRef.current.vx * dt,
            y: tgt.y + velocityRef.current.vy * dt,
            zoom: tgt.zoom,
          });
          targetCamRef.current = nextTarget;
          const decay = Math.exp(-8.5 * dt);
          velocityRef.current.vx *= decay;
          velocityRef.current.vy *= decay;
        } else {
          velocityRef.current.vx = 0;
          velocityRef.current.vy = 0;
        }
      }

      // Exponential smoothing: snappy during drag, silky glide for wheel/focus
      const responsiveness = isDraggingRef.current ? 32 : 13;
      const alpha = 1 - Math.exp(-responsiveness * dt);

      cur.x += (targetCamRef.current.x - cur.x) * alpha;
      cur.y += (targetCamRef.current.y - cur.y) * alpha;
      cur.zoom += (targetCamRef.current.zoom - cur.zoom) * alpha;

      applyCameraToDom(cur);

      const dx = Math.abs(targetCamRef.current.x - cur.x);
      const dy = Math.abs(targetCamRef.current.y - cur.y);
      const dz = Math.abs(targetCamRef.current.zoom - cur.zoom);
      const vel = Math.hypot(velocityRef.current.vx, velocityRef.current.vy);

      if (
        isDraggingRef.current ||
        dx > 0.15 ||
        dy > 0.15 ||
        dz > 0.0005 ||
        vel > 2
      ) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        cur.x = targetCamRef.current.x;
        cur.y = targetCamRef.current.y;
        cur.zoom = targetCamRef.current.zoom;
        applyCameraToDom(cur);
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [applyCameraToDom]);

  // Initial DOM sync & cleanup
  useEffect(() => {
    applyCameraToDom(currentCamRef.current);
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [applyCameraToDom]);

  // Native non-passive wheel listener: zooms smoothly toward cursor WITHOUT scrolling page
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      velocityRef.current = { vx: 0, vy: 0 };

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Cursor position in SVG viewport space (centered at 0,0)
      const cursorSvgX = ((e.clientX - rect.left) / rect.width) * VIEW_W - VIEW_W / 2;
      const cursorSvgY = ((e.clientY - rect.top) / rect.height) * VIEW_H - VIEW_H / 2;

      // Normalize wheel delta (supports both mouse notches & smooth trackpads)
      const deltaPx =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
          ? e.deltaY * 400
          : e.deltaY;

      const factor = Math.exp(-deltaPx * 0.0016);
      const prev = targetCamRef.current;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom * factor));
      const zoomRatio = nextZoom / prev.zoom;

      // Keep the point under the cursor anchored in place while zooming
      const nextX = cursorSvgX - (cursorSvgX - prev.x) * zoomRatio;
      const nextY = cursorSvgY - (cursorSvgY - prev.y) * zoomRatio;

      targetCamRef.current = clampCamera({
        x: nextX,
        y: nextY,
        zoom: nextZoom,
      });
      ensureAnimationLoop();
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, [ensureAnimationLoop]);

  const handleZoomBy = useCallback(
    (multiplier: number) => {
      velocityRef.current = { vx: 0, vy: 0 };
      const prev = targetCamRef.current;
      const nextZoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, prev.zoom * multiplier)
      );
      const ratio = nextZoom / prev.zoom;
      targetCamRef.current = clampCamera({
        x: prev.x * ratio,
        y: prev.y * ratio,
        zoom: nextZoom,
      });
      ensureAnimationLoop();
    },
    [ensureAnimationLoop]
  );

  const handleResetView = useCallback(() => {
    velocityRef.current = { vx: 0, vy: 0 };
    targetCamRef.current = { x: 0, y: 0, zoom: 1 };
    ensureAnimationLoop();
  }, [ensureAnimationLoop]);

  const focusOnLocation = useCallback(
    (loc: Location) => {
      setSelectedSlug(loc.slug);
      if (!loc.coordinates) return;
      velocityRef.current = { vx: 0, vy: 0 };
      const targetZoom = Math.max(targetCamRef.current.zoom, 1.5);
      const svgX = loc.coordinates.x * 10;
      const svgY = loc.coordinates.y * 7;
      targetCamRef.current = clampCamera({
        x: (VIEW_W / 2 - svgX) * targetZoom,
        y: (VIEW_H / 2 - svgY) * targetZoom,
        zoom: targetZoom,
      });
      ensureAnimationLoop();
    },
    [ensureAnimationLoop]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-map-control='true']")) return;
    if ((e.target as HTMLElement).closest("[data-map-pin='true']")) return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
    velocityRef.current = { vx: 0, vy: 0 };

    if (activePointersRef.current.size === 2) {
      // Transition into 2-finger pinch-to-zoom
      dragRef.current = null;
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = {
        lastDist: Math.max(10, dist),
        lastMidX: (pts[0].x + pts[1].x) / 2,
        lastMidY: (pts[0].y + pts[1].y) / 2,
      };
      isDraggingRef.current = true;
      setIsDragging(true);
      return;
    }

    if (activePointersRef.current.size === 1) {
      pinchRef.current = null;
      dragRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        lastClientX: e.clientX,
        lastClientY: e.clientY,
        lastTime: performance.now(),
        moved: false,
      };
      isDraggingRef.current = true;
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId) || !viewportRef.current)
      return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const rect = viewportRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // 2-finger pinch-to-zoom + midpoint pan
    if (activePointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.max(
        10,
        Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
      );
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;

      const scaleFactor = dist / pinchRef.current.lastDist;
      const prev = targetCamRef.current;
      const nextZoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, prev.zoom * scaleFactor)
      );
      const zoomRatio = nextZoom / prev.zoom;

      const midSvgX = ((midX - rect.left) / rect.width) * VIEW_W - VIEW_W / 2;
      const midSvgY = ((midY - rect.top) / rect.height) * VIEW_H - VIEW_H / 2;
      const panDxSvg =
        ((midX - pinchRef.current.lastMidX) / rect.width) * VIEW_W;
      const panDySvg =
        ((midY - pinchRef.current.lastMidY) / rect.height) * VIEW_H;

      const nextX = midSvgX - (midSvgX - prev.x) * zoomRatio + panDxSvg;
      const nextY = midSvgY - (midSvgY - prev.y) * zoomRatio + panDySvg;

      targetCamRef.current = clampCamera({
        x: nextX,
        y: nextY,
        zoom: nextZoom,
      });

      pinchRef.current = { lastDist: dist, lastMidX: midX, lastMidY: midY };
      ensureAnimationLoop();
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dt = Math.max(0.004, (now - drag.lastTime) / 1000);
    const scaleX = VIEW_W / rect.width;
    const scaleY = VIEW_H / rect.height;

    const dxSvg = (e.clientX - drag.lastClientX) * scaleX;
    const dySvg = (e.clientY - drag.lastClientY) * scaleY;

    if (
      !drag.moved &&
      Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) >
        3
    ) {
      drag.moved = true;
    }

    targetCamRef.current = clampCamera({
      x: targetCamRef.current.x + dxSvg,
      y: targetCamRef.current.y + dySvg,
      zoom: targetCamRef.current.zoom,
    });

    const instVx = dxSvg / dt;
    const instVy = dySvg / dt;
    velocityRef.current.vx = velocityRef.current.vx * 0.45 + instVx * 0.55;
    velocityRef.current.vy = velocityRef.current.vy * 0.45 + instVy * 0.55;

    drag.lastClientX = e.clientX;
    drag.lastClientY = e.clientY;
    drag.lastTime = now;

    ensureAnimationLoop();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    // If one finger remains after a pinch, hand off smoothly to 1-finger drag
    if (activePointersRef.current.size === 1) {
      pinchRef.current = null;
      const [[remainingId, pt]] = Array.from(activePointersRef.current.entries());
      dragRef.current = {
        pointerId: remainingId,
        startClientX: pt.x,
        startClientY: pt.y,
        lastClientX: pt.x,
        lastClientY: pt.y,
        lastTime: performance.now(),
        moved: true,
      };
      velocityRef.current = { vx: 0, vy: 0 };
      return;
    }

    pinchRef.current = null;
    if (dragRef.current) {
      const elapsedSinceMove = performance.now() - dragRef.current.lastTime;
      if (elapsedSinceMove > 70) {
        velocityRef.current = { vx: 0, vy: 0 };
      } else {
        const maxSpeed = 950;
        const spd = Math.hypot(velocityRef.current.vx, velocityRef.current.vy);
        if (spd > maxSpeed) {
          velocityRef.current.vx = (velocityRef.current.vx / spd) * maxSpeed;
          velocityRef.current.vy = (velocityRef.current.vy / spd) * maxSpeed;
        }
      }
      dragRef.current = null;
    }

    isDraggingRef.current = false;
    setIsDragging(false);
    ensureAnimationLoop();
  };

  const selectedParsed = selectedLocation
    ? parseVreyanName(selectedLocation.vreyan_name)
    : null;
  const selectedTh = selectedLocation
    ? LOCATION_TH[selectedLocation.slug]
    : undefined;
  const matchedLexSlug = selectedLocation
    ? lexiconLinks[selectedLocation.slug]
    : undefined;

  const filterButtons: { id: CategoryFilter; en: string; th: string }[] = [
    { id: "all", en: "All", th: "ทั้งหมด" },
    { id: "realms", en: "Realms", th: "ดินแดน" },
    { id: "landmarks", en: "Landmarks", th: "ภูมิประเทศ" },
    { id: "waters", en: "Islands & Seas", th: "เกาะและทะเล" },
  ];

  return (
    <div className="min-h-screen bg-[#EFE8D8] text-[#261B14]">
      {/* Top Editorial Header */}
      <header className="border-b border-[#261B14]/15 bg-[#EFE8D8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-4 lg:py-6">
          <div className="flex flex-col gap-3.5 lg:gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#9E2B25] mb-1 sm:mb-1.5">
                {isTh ? "02 • แผนที่ภูมิศาสตร์" : "02 • CARTOGRAPHIC SURVEY"}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-4 sm:gap-x-5 gap-y-1">
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#261B14]">
                  {isTh ? "แผนที่แห่งโลซิเอร์" : "Atlas of Lausier"}
                </h1>
                <div className="text-[#261B14]/85 translate-y-0.5">
                  <MekhiaScript text="Law Serr" ipa="[lɔ.sɛ:r]" size="md" />
                </div>
              </div>
            </div>

            {/* Era Toggle & Filter Strip (horizontal scroll on mobile, wrap on lg) */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap lg:items-center gap-2">
              <div className="inline-flex w-fit border border-[#261B14]/25 bg-[#E4DAC4]">
                <button
                  type="button"
                  onClick={() => setEra("634ap")}
                  className={`px-3 py-2 lg:py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    era === "634ap"
                      ? "bg-[#9E2B25] text-[#EFE8D8]"
                      : "text-[#261B14]/70 hover:text-[#261B14]"
                  }`}
                >
                  {isTh ? "L.E. 634 (สามประเทศ)" : "L.E. 634"}
                </button>
                <button
                  type="button"
                  onClick={() => setEra("pre-partition")}
                  className={`px-3 py-2 lg:py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] border-l border-[#261B14]/20 transition-colors cursor-pointer ${
                    era === "pre-partition"
                      ? "bg-[#234232] text-[#EFE8D8]"
                      : "text-[#261B14]/70 hover:text-[#261B14]"
                  }`}
                >
                  {isTh ? "จักรวรรดิเมเรส (L.E. 0–526)" : "Meres Empire (L.E. 0–526)"}
                </button>
              </div>

              <span className="hidden lg:inline-block h-5 w-px bg-[#261B14]/20 mx-1" />

              <div className="flex flex-nowrap overflow-x-auto no-scrollbar lg:flex-wrap lg:overflow-visible items-center gap-1">
                {filterButtons.map((btn) => {
                  const active = filter === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setFilter(btn.id)}
                      className={`shrink-0 px-2.5 py-2 lg:py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#234232] text-[#EFE8D8] border-[#234232]"
                          : "bg-transparent text-[#261B14]/75 border-[#261B14]/20 hover:border-[#261B14]/50 hover:text-[#261B14]"
                      }`}
                    >
                      {isTh ? btn.th : btn.en}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Split Cartographic Workspace */}
      <main className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 py-4 lg:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_370px] gap-4 lg:gap-6 items-start">
          {/* LEFT: Antique Copperplate Map Scroll */}
          <motion.section
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, clipPath: "inset(0% 10% 0% 10%)" }
            }
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-stretch"
          >
            <ScrollRoller side="left" />
            <div className="flex-1 min-w-0 border border-[#261B14]/25 bg-[#E4DAC4] p-1.5 sm:p-3">
              <div className="relative border border-[#261B14]/45 bg-[#EAE1CD] overflow-hidden">
              {/* Top plate strip */}
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#261B14]/20 bg-[#E4DAC4]/80 font-mono text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#261B14]/70">
                <span className="truncate">
                  {isTh
                    ? "แผ่นที่ ๐๑ • โลซิเอร์และเลบเบรล"
                    : "PLATE I • LAUSIER & LEBBREL"}
                </span>
                <span ref={zoomReadoutRef} className="shrink-0 ml-2">
                  100%
                </span>
              </div>

              {/* Interactive SVG Canvas (taller viewport on mobile, exact 10:7 on desktop) */}
              <div
                ref={viewportRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ ["--pin-scale" as string]: "1" }}
                className={`relative w-full h-[52dvh] min-h-[330px] sm:h-[58dvh] lg:h-auto lg:aspect-[10/7] select-none touch-none overflow-hidden overscroll-contain ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                {/* Floating Zoom Controls (larger tap targets on mobile) */}
                <div
                  data-map-control="true"
                  className="absolute top-2.5 right-2.5 lg:top-3 lg:right-3 z-20 flex flex-col border border-[#261B14]/30 bg-[#EFE8D8]/95"
                >
                  <button
                    type="button"
                    onClick={() => handleZoomBy(1.28)}
                    aria-label="Zoom in"
                    className="p-2.5 lg:p-2 text-[#261B14] hover:bg-[#234232] hover:text-[#EFE8D8] transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoomBy(1 / 1.28)}
                    aria-label="Zoom out"
                    className="p-2.5 lg:p-2 border-t border-[#261B14]/20 text-[#261B14] hover:bg-[#234232] hover:text-[#EFE8D8] transition-colors cursor-pointer"
                  >
                    <Minus className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset view"
                    className="p-2.5 lg:p-2 border-t border-[#261B14]/20 text-[#261B14] hover:bg-[#9E2B25] hover:text-[#EFE8D8] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                  </button>
                </div>

                {/* Scale Bar (Bottom-Left) */}
                <div className="pointer-events-none absolute bottom-3 left-3 z-10 border border-[#261B14]/25 bg-[#EFE8D8]/90 px-2.5 py-1.5">
                  <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#261B14]/75">
                    <span>0</span>
                    <div className="flex h-1.5 w-20 border border-[#261B14]/70">
                      <div className="w-1/2 bg-[#261B14]/80" />
                      <div className="w-1/2 bg-transparent" />
                    </div>
                    <span>{isTh ? "400 ลีก" : "400 LEAGUES"}</span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                  className="h-full w-full block"
                  role="img"
                  aria-label="Cartographic survey map of Lausier and Lebbrel"
                >
                  <defs>
                    <pattern
                      id="sea-lines"
                      width="28"
                      height="14"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 2 7 Q 7 5 12 7 T 22 7"
                        fill="none"
                        stroke="#7C532B"
                        strokeOpacity="0.11"
                        strokeWidth="0.8"
                      />
                    </pattern>
                    <pattern
                      id="land-grain"
                      width="10"
                      height="10"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 0 10 L 10 0"
                        stroke="#7C532B"
                        strokeOpacity="0.06"
                        strokeWidth="0.6"
                      />
                    </pattern>
                    <clipPath id="lausier-clip">
                      <path d="M 305 162 C 365 152 440 144 525 148 C 615 152 705 170 765 215 C 815 252 835 318 825 385 C 815 445 782 496 732 528 C 685 556 622 554 568 538 C 520 524 468 532 422 536 C 375 540 330 534 298 510 C 266 486 248 452 252 412 C 256 376 242 346 254 308 C 266 268 272 198 305 162 Z" />
                    </clipPath>
                  </defs>

                  {/* Pan + Zoom World Group (driven directly via rAF ref for 60fps) */}
                  <g ref={worldGroupRef}>
                    {/* Sea Base */}
                    <rect
                      x="-600"
                      y="-600"
                      width={VIEW_W + 1200}
                      height={VIEW_H + 1200}
                      fill="#E7DEC8"
                    />
                    <rect
                      x="-600"
                      y="-600"
                      width={VIEW_W + 1200}
                      height={VIEW_H + 1200}
                      fill="url(#sea-lines)"
                    />

                    {/* Engraved Graticule */}
                    <g
                      stroke="#7C532B"
                      strokeOpacity="0.16"
                      strokeWidth="0.7"
                      strokeDasharray="3 5"
                    >
                      {[140, 280, 420, 560].map((y) => (
                        <line
                          key={`lat-${y}`}
                          x1="-200"
                          y1={y}
                          x2={VIEW_W + 200}
                          y2={y}
                        />
                      ))}
                      {[166, 333, 500, 666, 833].map((x) => (
                        <line
                          key={`lon-${x}`}
                          x1={x}
                          y1="-200"
                          x2={x}
                          y2={VIEW_H + 200}
                        />
                      ))}
                    </g>

                    {/* Rhumb Lines from SW Compass Rose */}
                    <g stroke="#7C532B" strokeOpacity="0.1" strokeWidth="0.6">
                      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
                        (deg) => {
                          const rad = (deg * Math.PI) / 180;
                          const x2 = (145 + Math.cos(rad) * 1100).toFixed(2);
                          const y2 = (575 + Math.sin(rad) * 1100).toFixed(2);
                          return (
                            <line
                              key={`rhumb-${deg}`}
                              x1="145"
                              y1="575"
                              x2={x2}
                              y2={y2}
                            />
                          );
                        }
                      )}
                    </g>

                    {/* Engraved Compass Rose Watermark (SW Ocean) */}
                    <g transform="translate(145, 575)" opacity="0.55">
                      <circle
                        r="34"
                        fill="none"
                        stroke="#7C532B"
                        strokeWidth="0.8"
                      />
                      <circle
                        r="26"
                        fill="none"
                        stroke="#7C532B"
                        strokeWidth="0.5"
                        strokeDasharray="2 3"
                      />
                      <polygon
                        points="0,-38 5,-5 38,0 5,5 0,38 -5,5 -38,0 -5,-5"
                        fill="none"
                        stroke="#261B14"
                        strokeWidth="0.9"
                      />
                      <polygon points="0,-36 4,-4 0,0" fill="#9E2B25" />
                      <polygon
                        points="0,36 -4,4 0,0"
                        fill="#261B14"
                        opacity="0.5"
                      />
                      <circle r="2.5" fill="#9E2B25" />
                      <text
                        x="0"
                        y="-43"
                        textAnchor="middle"
                        className="fill-[#261B14] font-serif text-[10px] tracking-[0.2em]"
                      >
                        N
                      </text>
                    </g>

                    {/* === LANDMASS 1: NORTHERN CONTINENT (LEBBREL) === */}
                    <g>
                      <path
                        d="M 165 -20 L 895 -20 L 895 86 C 835 104 775 112 715 122 C 645 134 575 128 505 124 C 435 120 365 132 305 124 C 255 118 205 98 175 72 C 165 55 165 20 165 -20 Z"
                        fill="none"
                        stroke="#7C532B"
                        strokeOpacity="0.22"
                        strokeWidth="6"
                      />
                      <path
                        d="M 165 -20 L 895 -20 L 895 86 C 835 104 775 112 715 122 C 645 134 575 128 505 124 C 435 120 365 132 305 124 C 255 118 205 98 175 72 C 165 55 165 20 165 -20 Z"
                        fill="#F2ECE0"
                        stroke="#261B14"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M 165 -20 L 895 -20 L 895 86 C 835 104 775 112 715 122 C 645 134 575 128 505 124 C 435 120 365 132 305 124 C 255 118 205 98 175 72 C 165 55 165 20 165 -20 Z"
                        fill="url(#land-grain)"
                      />
                      <text
                        x="500"
                        y="56"
                        textAnchor="middle"
                        className="fill-[#261B14]/35 font-serif text-[16px] tracking-[0.42em] uppercase pointer-events-none"
                      >
                        {isTh ? "เลบเบรล" : "LEBBREL"}
                      </text>
                    </g>

                    {/* === LANDMASS 2: CONTINENT OF LAUSIER === */}
                    <g>
                      <path
                        d="M 305 162 C 365 152 440 144 525 148 C 615 152 705 170 765 215 C 815 252 835 318 825 385 C 815 445 782 496 732 528 C 685 556 622 554 568 538 C 520 524 468 532 422 536 C 375 540 330 534 298 510 C 266 486 248 452 252 412 C 256 376 242 346 254 308 C 266 268 272 198 305 162 Z"
                        fill="none"
                        stroke="#7C532B"
                        strokeOpacity="0.22"
                        strokeWidth="7"
                      />
                      <path
                        d="M 305 162 C 365 152 440 144 525 148 C 615 152 705 170 765 215 C 815 252 835 318 825 385 C 815 445 782 496 732 528 C 685 556 622 554 568 538 C 520 524 468 532 422 536 C 375 540 330 534 298 510 C 266 486 248 452 252 412 C 256 376 242 346 254 308 C 266 268 272 198 305 162 Z"
                        fill="#F5F0E4"
                      />

                      {era === "634ap" && (
                        <g clipPath="url(#lausier-clip)">
                          {/* Chestein (North — mountainous fortress above Mirefoss–Wintervale–Ashbourne range) */}
                          <path
                            d="M 220 120 L 860 120 L 860 285 C 745 275 635 288 535 286 C 460 284 415 245 365 248 C 315 252 275 268 220 280 Z"
                            fill="#7C532B"
                            fillOpacity="0.09"
                          />
                          {/* Vofraynia (West & South — bordering Deshan Strait & Alnarian Sea) */}
                          <path
                            d="M 220 280 C 275 268 315 252 365 248 C 415 245 460 284 535 286 C 542 355 552 428 564 560 L 220 560 Z"
                            fill="#234232"
                            fillOpacity="0.08"
                          />
                          {/* Afrana (Central-East river plains — inheritor of Old Meres heartland) */}
                          <path
                            d="M 535 286 C 635 288 745 275 860 285 L 860 580 L 564 560 C 552 428 542 355 535 286 Z"
                            fill="#9E2B25"
                            fillOpacity="0.075"
                          />
                          {/* Dashed Political Borders */}
                          {/* Chestein Southern Mountain Border (Mirefoss -> Wintervale -> NE Ashbourne -> East coast) */}
                          <path
                            d="M 258 274 C 305 260 350 245 395 248 C 455 252 490 284 535 286 C 625 288 730 276 822 284"
                            fill="none"
                            stroke="#9E2B25"
                            strokeOpacity="0.68"
                            strokeWidth="1.4"
                            strokeDasharray="6 4"
                          />
                          {/* Vofraynia – Afrana Eastern River Plains Border */}
                          <path
                            d="M 535 286 C 542 355 552 428 562 536"
                            fill="none"
                            stroke="#9E2B25"
                            strokeOpacity="0.68"
                            strokeWidth="1.4"
                            strokeDasharray="6 4"
                          />
                        </g>
                      )}

                      <path
                        d="M 305 162 C 365 152 440 144 525 148 C 615 152 705 170 765 215 C 815 252 835 318 825 385 C 815 445 782 496 732 528 C 685 556 622 554 568 538 C 520 524 468 532 422 536 C 375 540 330 534 298 510 C 266 486 248 452 252 412 C 256 376 242 346 254 308 C 266 268 272 198 305 162 Z"
                        fill="url(#land-grain)"
                        stroke="#261B14"
                        strokeWidth="1.6"
                      />

                      {/* Engraved River Basin Waterways (Ashbourne, Amplecot & Afrana plains) */}
                      <g
                        fill="none"
                        stroke="#234232"
                        strokeOpacity="0.34"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                      >
                        <path d="M 525 285 C 538 335 558 375 595 412 C 632 448 656 490 662 544" />
                        <path d="M 480 315 C 504 358 515 405 512 455 C 508 492 496 515 488 530" />
                        <path d="M 675 284 C 698 332 722 375 744 432 C 756 462 762 486 764 504" />
                        <path d="M 340 288 C 352 332 378 368 386 415 C 392 454 388 495 384 532" />
                      </g>

                      {era === "634ap" ? (
                        <g className="pointer-events-none select-none font-serif uppercase">
                          <text
                            x="575"
                            y="218"
                            textAnchor="middle"
                            className="fill-[#7C532B]/55 text-[15px] tracking-[0.34em]"
                          >
                            {isTh ? "เชสไตน์" : "CHESTEIN"}
                          </text>
                          <text
                            x="392"
                            y="346"
                            textAnchor="middle"
                            className="fill-[#234232]/45 text-[15px] tracking-[0.34em]"
                          >
                            {isTh ? "โวเฟรย์เนีย" : "VOFRAYNIA"}
                          </text>
                          <text
                            x="692"
                            y="432"
                            textAnchor="middle"
                            className="fill-[#9E2B25]/48 text-[15px] tracking-[0.34em]"
                          >
                            {isTh ? "อาฟรานา" : "AFRANA"}
                          </text>
                        </g>
                      ) : (
                        <text
                          x="535"
                          y="370"
                          textAnchor="middle"
                          className="fill-[#261B14]/28 font-serif text-[26px] tracking-[0.55em] uppercase pointer-events-none select-none"
                        >
                          {isTh ? "โลซิเอร์" : "LAUSIER"}
                        </text>
                      )}
                    </g>

                    {/* === BRELZON MOUNTAIN RANGE (Mirefoss -> Wintervale -> NE Ashbourne) === */}
                    <g
                      stroke="#261B14"
                      strokeOpacity="0.65"
                      strokeWidth="1.15"
                      fill="#EAE1CD"
                    >
                      {[
                        [295, 266, 15],
                        [322, 258, 19],
                        [350, 250, 21],
                        [378, 246, 22],
                        [408, 250, 20],
                        [438, 258, 23],
                        [468, 268, 21],
                        [498, 276, 19],
                        [528, 282, 18],
                        [562, 284, 17],
                        [598, 282, 18],
                        [636, 280, 17],
                      ].map(([mx, my, mh], idx) => (
                        <g key={`peak-${idx}`}>
                          <path
                            d={`M ${mx - mh * 0.85} ${my + 6} L ${mx} ${
                              my - mh
                            } L ${mx + mh * 0.85} ${my + 6}`}
                          />
                          <path
                            d={`M ${mx} ${my - mh} L ${mx + mh * 0.3} ${
                              my + 5
                            }`}
                            strokeOpacity="0.35"
                            strokeWidth="0.9"
                          />
                        </g>
                      ))}
                    </g>

                    {/* === LANDMASS 3: DESHAN (ACROSS DESHAN STRAIT) === */}
                    <g>
                      <path
                        d="M 105 304 C 138 294 168 312 178 346 C 186 378 170 416 138 426 C 108 436 86 412 82 374 C 78 340 88 312 105 304 Z"
                        fill="none"
                        stroke="#7C532B"
                        strokeOpacity="0.22"
                        strokeWidth="5"
                      />
                      <path
                        d="M 105 304 C 138 294 168 312 178 346 C 186 378 170 416 138 426 C 108 436 86 412 82 374 C 78 340 88 312 105 304 Z"
                        fill="#F5F0E4"
                        stroke="#261B14"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M 105 304 C 138 294 168 312 178 346 C 186 378 170 416 138 426 C 108 436 86 412 82 374 C 78 340 88 312 105 304 Z"
                        fill="url(#land-grain)"
                      />
                    </g>

                    {/* === LANDMASS 4: QE ISLAND (WEST OF ERRINSHIRE) === */}
                    <g>
                      <path
                        d="M 224 486 C 238 478 254 484 256 496 C 258 508 244 514 230 510 C 218 506 214 494 224 486 Z"
                        fill="none"
                        stroke="#7C532B"
                        strokeOpacity="0.22"
                        strokeWidth="4"
                      />
                      <path
                        d="M 224 486 C 238 478 254 484 256 496 C 258 508 244 514 230 510 C 218 506 214 494 224 486 Z"
                        fill="#F5F0E4"
                        stroke="#261B14"
                        strokeWidth="1.2"
                      />
                    </g>

                    {/* Engraved Sea & Strait Typography */}
                    <text
                      x="216"
                      y="372"
                      textAnchor="middle"
                      transform="rotate(-76 216 372)"
                      className="fill-[#7C532B]/48 font-serif italic text-[10.5px] tracking-[0.26em] pointer-events-none select-none"
                    >
                      {isTh ? "ช่องแคบเดชาน" : "DESHAN STRAIT"}
                    </text>
                    <text
                      x="480"
                      y="625"
                      textAnchor="middle"
                      className="fill-[#7C532B]/45 font-serif italic text-[15px] tracking-[0.38em] pointer-events-none select-none"
                    >
                      {isTh ? "ทะเลอัลนาเรียน" : "ALNARIAN SEA"}
                    </text>

                    {/* === LOCATION MARKERS === */}
                    {filteredLocations.map((loc) => {
                      if (!loc.coordinates) return null;
                      const cx = loc.coordinates.x * 10;
                      const cy = loc.coordinates.y * 7;
                      const isSelected = loc.slug === selectedLocation?.slug;
                      const isHovered = loc.slug === hoveredSlug;
                      const isRealm =
                        loc.category === "Nation" ||
                        loc.category === "Continent";
                      const isSea = loc.category === "Sea";
                      const displayLabel = isTh
                        ? LOCATION_TH[loc.slug]?.name ?? loc.name
                        : loc.name;

                      return (
                        <g
                          key={loc.slug}
                          data-map-pin="true"
                          transform={`translate(${cx}, ${cy})`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSlug(loc.slug);
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            focusOnLocation(loc);
                          }}
                          onMouseEnter={() => setHoveredSlug(loc.slug)}
                          onMouseLeave={() => setHoveredSlug(null)}
                          className="cursor-pointer"
                        >
                          {/* Inner counter-scaled group keeps pins crisp at all zoom levels */}
                          <g
                            style={{
                              transform: "scale(var(--pin-scale, 1))",
                              transformOrigin: "0px 0px",
                            }}
                          >
                            <circle r="18" fill="transparent" />

                            {(isSelected || isHovered) && (
                              <circle
                                r={isSelected ? 14 : 11}
                                fill="none"
                                stroke={isSelected ? "#9E2B25" : "#234232"}
                                strokeWidth={isSelected ? 1.4 : 1}
                                strokeDasharray={isSelected ? undefined : "2 2"}
                                opacity={isSelected ? 0.9 : 0.7}
                              />
                            )}

                            {isRealm ? (
                              <polygon
                                points="0,-6.5 6.5,0 0,6.5 -6.5,0"
                                fill={isSelected ? "#9E2B25" : "#234232"}
                                stroke="#EFE8D8"
                                strokeWidth="1.2"
                              />
                            ) : loc.category === "Landmark" ? (
                              <polygon
                                points="0,-6.5 6,5 -6,5"
                                fill={isSelected ? "#9E2B25" : "#7C532B"}
                                stroke="#EFE8D8"
                                strokeWidth="1.1"
                              />
                            ) : isSea ? (
                              <rect
                                x="-4.5"
                                y="-4.5"
                                width="9"
                                height="9"
                                transform="rotate(45)"
                                fill={isSelected ? "#9E2B25" : "#EFE8D8"}
                                stroke="#7C532B"
                                strokeWidth="1.4"
                              />
                            ) : (
                              <>
                                <circle
                                  r="5"
                                  fill="#EFE8D8"
                                  stroke={isSelected ? "#9E2B25" : "#261B14"}
                                  strokeWidth="1.5"
                                />
                                <circle
                                  r="2"
                                  fill={isSelected ? "#9E2B25" : "#261B14"}
                                />
                              </>
                            )}

                            {/* Cartographic Pin Label */}
                            <g transform="translate(0, 17)">
                              <rect
                                x={-(displayLabel.length * 3.4 + 7)}
                                y="-9.5"
                                width={displayLabel.length * 6.8 + 14}
                                height="15"
                                fill={isSelected ? "#261B14" : "#EFE8D8"}
                                fillOpacity={isSelected ? 0.94 : 0.88}
                                stroke="#261B14"
                                strokeOpacity={isSelected ? 1 : 0.22}
                                strokeWidth="0.7"
                              />
                              <text
                                y="1.5"
                                textAnchor="middle"
                                className={`font-medium select-none ${
                                  isSelected
                                    ? "fill-[#EFE8D8]"
                                    : "fill-[#261B14]"
                                }`}
                                style={{
                                  fontFamily: isTh
                                    ? "var(--font-thai), sans-serif"
                                    : "var(--font-cormorant), Georgia, serif",
                                  fontSize: isTh ? "10px" : "11.5px",
                                  letterSpacing: isTh ? "0" : "0.04em",
                                }}
                              >
                                {displayLabel}
                              </text>
                            </g>
                          </g>
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </div>

              {/* Mobile Quick-Jump Location Rail (one-thumb access right below map) */}
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-1.5 px-2.5 py-2 border-t border-[#261B14]/20 bg-[#EFE8D8] lg:hidden">
                {filteredLocations.map((loc) => {
                  const active = loc.slug === selectedLocation?.slug;
                  const thMeta = LOCATION_TH[loc.slug];
                  return (
                    <button
                      key={`mob-${loc.slug}`}
                      type="button"
                      onClick={() => focusOnLocation(loc)}
                      className={`shrink-0 px-3 py-1.5 font-serif text-sm border transition-colors ${
                        active
                          ? "bg-[#234232] text-[#EFE8D8] border-[#234232]"
                          : "bg-[#E4DAC4]/70 text-[#261B14] border-[#261B14]/20"
                      }`}
                    >
                      {isTh ? thMeta?.name ?? loc.name : loc.name}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Legend Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 border-t border-[#261B14]/20 bg-[#E4DAC4]/80 font-mono text-[10px] uppercase tracking-[0.14em] text-[#261B14]/75">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#234232]" />
                    {isTh ? "ดินแดน" : "Realm"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-0 w-0 border-l-[4px] border-r-[4px] border-b-[7px] border-l-transparent border-r-transparent border-b-[#7C532B]" />
                    {isTh ? "ภูมิประเทศ" : "Landmark"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2 w-2 rotate-45 border border-[#7C532B] bg-[#EFE8D8]" />
                    {isTh ? "เกาะและทะเล" : "Island / Sea"}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[#7C532B]">
                  <Layers className="h-3 w-3" />
                  {era === "634ap"
                    ? isTh
                      ? "เขตแดน L.E. 634"
                      : "L.E. 634 BORDERS"
                    : isTh
                    ? "จักรวรรดิเมเรส (L.E. 0–526)"
                    : "MERES EMPIRE (L.E. 0–526)"}
                </span>
              </div>
              </div>
            </div>
            <ScrollRoller side="right" />
          </motion.section>

          {/* RIGHT: Archival Gazetteer Dossier + Index */}
          <aside className="relative flex flex-col border border-[#261B14]/25 bg-[#EFE8D8]">
            {selectedLocation && selectedParsed && (
              <div className="relative p-5 border-b border-[#261B14]/20">
                <BrassCornerBrackets size="sm" />
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <WaxSealMark size="sm" className="opacity-85" />
                    <span className="inline-block px-2 py-0.5 bg-[#234232] text-[#EFE8D8] font-mono text-[10px] uppercase tracking-[0.16em]">
                      {isTh
                        ? CATEGORY_LABELS[selectedLocation.category]?.th ??
                          selectedLocation.category
                        : CATEGORY_LABELS[selectedLocation.category]?.en ??
                          selectedLocation.category}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.12em] text-[#7C532B]">
                    {formatGeoCoord(selectedLocation.coordinates)}
                  </span>
                </div>

                <div className="border border-[#261B14]/20 bg-[#183024] text-[#EFE8D8] px-4 py-5 mb-4 flex flex-col items-center justify-center text-center">
                  <div className="text-[#EFE8D8] mb-2">
                    <MekhiaScript
                      text={selectedParsed.headword}
                      ipa={selectedParsed.ipa}
                      size="lg"
                    />
                  </div>
                  <div className="font-serif text-base tracking-wide text-[#EFE8D8]/90">
                    {selectedParsed.headword}
                  </div>
                  {selectedParsed.ipa && (
                    <div className="font-ipa text-xs text-[#E4DAC4]/70 mt-0.5">
                      {selectedParsed.ipa}
                    </div>
                  )}
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#261B14] leading-tight">
                      {isTh
                        ? selectedTh?.name ?? selectedLocation.name
                        : selectedLocation.name}
                    </h2>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9E2B25] mt-1">
                      {isTh
                        ? selectedTh?.region ?? selectedLocation.region
                        : selectedLocation.region}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => focusOnLocation(selectedLocation)}
                    title={isTh ? "ซูมไปยังพิกัดนี้" : "Center on map"}
                    className="p-2 border border-[#261B14]/20 text-[#261B14]/75 hover:bg-[#234232] hover:text-[#EFE8D8] hover:border-[#234232] transition-colors cursor-pointer"
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#261B14]/85">
                  {isTh
                    ? selectedTh?.description ?? selectedLocation.description
                    : selectedLocation.description}
                </p>

                {matchedLexSlug && (
                  <div className="mt-4 pt-4 border-t border-[#261B14]/15">
                    <Link
                      href={`/dictionary?word=${encodeURIComponent(
                        matchedLexSlug
                      )}`}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[#9E2B25] hover:text-[#261B14] transition-colors"
                    >
                      <span>
                        {isTh ? "เปิดในพจนานุกรม" : "Open in Lexicon"}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Gazetteer Directory List (Desktop sidebar; mobile uses quick-jump rail above) */}
            <div className="hidden lg:block bg-[#E4DAC4]/50">
              <div className="flex items-center justify-between px-5 py-2.5 border-b border-[#261B14]/15">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#261B14]/70">
                  <Compass className="h-3 w-3 text-[#9E2B25]" />
                  {isTh ? "สารบัญสถานที่" : "GAZETTEER INDEX"}
                </span>
                <span className="font-mono text-[10px] text-[#7C532B]">
                  {filteredLocations.length}
                </span>
              </div>

              <ul className="max-h-[280px] overflow-y-auto overscroll-contain divide-y divide-[#261B14]/10">
                {filteredLocations.map((loc) => {
                  const active = loc.slug === selectedLocation?.slug;
                  const thMeta = LOCATION_TH[loc.slug];
                  return (
                    <li key={loc.slug}>
                      <button
                        type="button"
                        onClick={() => focusOnLocation(loc)}
                        onMouseEnter={() => setHoveredSlug(loc.slug)}
                        onMouseLeave={() => setHoveredSlug(null)}
                        className={`w-full text-left px-5 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          active
                            ? "bg-[#234232] text-[#EFE8D8]"
                            : "hover:bg-[#E4DAC4] text-[#261B14]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-serif text-base font-medium truncate">
                            {isTh ? thMeta?.name ?? loc.name : loc.name}
                          </div>
                          <div
                            className={`font-mono text-[10px] uppercase tracking-[0.12em] truncate ${
                              active ? "text-[#E4DAC4]/75" : "text-[#7C532B]"
                            }`}
                          >
                            {isTh ? thMeta?.region ?? loc.region : loc.region}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] px-1.5 py-0.5 border ${
                            active
                              ? "border-[#EFE8D8]/30 text-[#EFE8D8]"
                              : "border-[#261B14]/20 text-[#261B14]/65"
                          }`}
                        >
                          {isTh
                            ? CATEGORY_LABELS[loc.category]?.th ?? loc.category
                            : loc.category}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
