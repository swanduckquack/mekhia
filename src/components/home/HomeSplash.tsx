"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  BookMarked,
  BookOpen,
  Compass,
  ScrollText,
  Users,
} from "lucide-react";
import { MekhiaScript } from "@/components/mekhia/MekhiaScript";
import { StarfieldCanvas } from "@/components/home/StarfieldCanvas";
import { WorldCrestPlaceholder } from "@/components/home/WorldCrestPlaceholder";

const PORTAL_CARDS = [
  {
    href: "/characters",
    title: "Characters",
    vreyan: "Zan Zen",
    subtitle: "Sovereigns, Archivists & Envoys",
    description:
      "Meet the noble houses of Meres, keepers of the Celestial Scriptorium, and pivotal figures across Vofraynia, Afrana, and Chestien.",
    icon: Users,
    badge: "Portal Preview",
    accent: "from-gold/20 via-gold/5 to-transparent",
  },
  {
    href: "/map",
    title: "World Map",
    vreyan: "Law Serr",
    subtitle: "Atlas of the Southern Continent",
    description:
      "Chart the realms of Lausier from the gilded citadels of Vofraynia to the littoral sanctuaries of Afrana and Chestien.",
    icon: Compass,
    badge: "Portal Preview",
    accent: "from-celestial/25 via-celestial/5 to-transparent",
  },
  {
    href: "/history",
    title: "History & Lore",
    vreyan: "I Rra Fu",
    subtitle: "Chronicles of Five Millennia",
    description:
      "Trace the Kudul lineage from the liturgical myths of the Order of Veritea through the Great Partition and modern Meresian courts.",
    icon: ScrollText,
    badge: "Portal Preview",
    accent: "from-gold/20 via-celestial/10 to-transparent",
  },
  {
    href: "/grammar",
    title: "Grammar Reference",
    vreyan: "Gi Na Fu",
    subtitle: "Phonology, Morphology & Mekhia",
    description:
      "Study Vreyan tense prefixes, passive assimilation, numeral classifiers, honorific registers, and the Mekhia abugida orthography.",
    icon: BookMarked,
    badge: "Live Reference",
    accent: "from-celestial/20 via-gold/10 to-transparent",
  },
];

export function HomeSplash() {
  const scrollToPortals = () => {
    const target = document.getElementById("lausier-portals");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Hero Splash Section */}
      <section className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        {/* Background Atmospheric Layers */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(124,156,184,0.12)_0%,rgba(11,13,18,0.92)_58%,#0B0D12_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-1/3 mx-auto h-[420px] max-w-3xl rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.10)_0%,transparent_70%)] blur-3xl"
          aria-hidden="true"
        />
        <StarfieldCanvas />

        {/* Decorative subtle astrolabe backdrop watermark */}
        <svg
          viewBox="0 0 800 800"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 text-gold/[0.045]"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="400" cy="400" r="360" stroke="currentColor" strokeWidth="1" />
          <circle
            cx="400"
            cy="400"
            r="285"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="6 8"
          />
          <circle cx="400" cy="400" r="210" stroke="currentColor" strokeWidth="0.8" />
          <line x1="40" y1="400" x2="760" y2="400" stroke="currentColor" strokeWidth="0.8" />
          <line x1="400" y1="40" x2="400" y2="760" stroke="currentColor" strokeWidth="0.8" />
        </svg>

        {/* Centerpiece Content */}
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <WorldCrestPlaceholder />
          </motion.div>

          {/* Mekhia Script Hero Banner */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-6 flex flex-col items-center"
          >
            <div className="mb-3 inline-flex items-center gap-3 rounded-full border border-gold/25 bg-obsidian-panel/75 px-4 py-1 text-[11px] uppercase tracking-[0.26em] text-celestial-soft backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Mekhia Abugida Archive
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            </div>

            <div className="text-gold drop-shadow-[0_0_18px_rgba(212,175,55,0.35)]">
              <MekhiaScript text="Ve Ray An" size="hero" />
            </div>
          </motion.div>

          {/* English Display Title */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.25 }}
            className="font-display gold-shimmer mt-3 text-5xl font-bold tracking-[0.28em] sm:text-6xl md:text-7xl"
          >
            VREYAN
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.35 }}
            className="mt-4 font-display text-xs uppercase tracking-[0.26em] text-celestial-soft sm:text-sm"
          >
            Tongue of the Kingdom of Meres &bull; Continent of Lausier
          </motion.p>

          {/* Divider */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.42 }}
            className="my-6 flex items-center gap-3"
          >
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/60" />
            <span className="h-2 w-2 rotate-45 border border-gold bg-obsidian" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/60" />
          </motion.div>

          {/* 2-Sentence Lore Hook */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.48 }}
            className="max-w-2xl text-sm leading-relaxed text-parchment-muted sm:text-base"
          >
            Descended from a five-thousand-year Kudul linguistic lineage, Vreyan
            bridges the liturgical oaths of ancient Lausier and the high-court
            diplomacy of Meres. Standardized in the geometric Mekhia abugida
            prior to the Great Partition, its living lexicon preserves the voice
            of a divided continent.
          </motion.p>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.58 }}
            className="mt-9 flex flex-col items-center gap-4 sm:flex-row"
          >
            <Link
              href="/dictionary"
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-lg border border-gold/70 bg-gradient-to-b from-gold/25 to-gold/10 px-7 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft shadow-[0_0_30px_rgba(212,175,55,0.2)] transition-all hover:border-gold hover:bg-gold/25 hover:text-parchment hover:shadow-[0_0_38px_rgba(212,175,55,0.35)]"
            >
              <BookOpen className="h-4 w-4 text-gold transition-transform group-hover:scale-110" />
              <span>Explore the Lexicon</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <button
              type="button"
              onClick={scrollToPortals}
              className="group inline-flex items-center gap-2.5 rounded-lg border border-celestial/35 bg-obsidian-panel/80 px-7 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.2em] text-parchment transition-all hover:border-celestial hover:bg-obsidian-card hover:text-celestial-soft"
            >
              <span>Enter Lausier</span>
              <ArrowDown className="h-4 w-4 text-celestial transition-transform group-hover:translate-y-0.5" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* 4-Card Portal Preview Grid */}
      <section
        id="lausier-portals"
        className="relative border-t border-gold/15 bg-gradient-to-b from-obsidian via-obsidian-panel/50 to-obsidian px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col items-center text-center">
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-celestial">
              Gateways of the Archive
            </span>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-[0.16em] text-parchment sm:text-3xl">
              ENTER THE CONTINENT OF LAUSIER
            </h2>
            <p className="mt-3 max-w-xl text-sm text-parchment-muted">
              Navigate the pillars of the Vreyan worldbuilding codex. The living
              dictionary is open now, with four companion archives in active
              curation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PORTAL_CARDS.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.href}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <Link
                    href={card.href}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-gold/20 bg-obsidian-panel/90 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-[0_14px_40px_rgba(0,0,0,0.55),0_0_25px_rgba(212,175,55,0.12)]"
                  >
                    {/* Top gradient glow */}
                    <div
                      className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${card.accent} opacity-70 transition-opacity group-hover:opacity-100`}
                    />

                    <div className="relative">
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-gold/25 bg-obsidian/90 text-gold transition-colors group-hover:border-gold/60 group-hover:text-gold-soft">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-full border border-celestial/25 bg-celestial/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-celestial-soft">
                          {card.badge}
                        </span>
                      </div>

                      <div className="mt-5 text-gold/80 transition-colors group-hover:text-gold">
                        <MekhiaScript text={card.vreyan} size="sm" />
                      </div>

                      <h3 className="font-display mt-3 text-lg font-semibold tracking-[0.1em] text-parchment group-hover:text-gold-soft transition-colors">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-celestial">
                        {card.subtitle}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-parchment-muted">
                        {card.description}
                      </p>
                    </div>

                    <div className="relative mt-6 flex items-center gap-2 pt-4 border-t border-white/5 text-xs font-medium uppercase tracking-[0.16em] text-gold/80 group-hover:text-gold-soft">
                      <span>Open Portal</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
