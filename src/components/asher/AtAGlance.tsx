"use client";

import { motion } from "framer-motion";
import { Reveal, Eyebrow, StatValue } from "./primitives";
import { GLANCE_STATS, BRANDS } from "./data";

// Only Play mode's "At a Glance" zone (PlaySections.tsx) still uses this cycling headline.
// The full stop is part of each word so it can never wrap onto its own line.
export const GLANCE_YEARS_WORDS = ["on Stage.", "in Marketing.", "as Jesus."];
export const GLANCE_INTERVAL_MS = 1800;

export function AtAGlance() {
  return (
    <section
      id="glance"
      className="relative overflow-hidden border-t border-amber-faint bg-stage px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-grid-paper opacity-40"
        aria-hidden
      />

      <div className="relative mx-auto max-w-[1500px]">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          {/* Left — heading + brands */}
          <Reveal>
            <Eyebrow index="05" label="At a Glance" />
            <h2 className="mt-6 font-display text-4xl font-semibold leading-[1.15] tracking-[-0.02em] text-ivory sm:text-5xl xl:text-6xl text-balance">
              My Work in Numbers
            </h2>

            {/* Brands */}
            <div className="mt-10">
              <p className="font-mono-stage text-[13px] uppercase tracking-[0.12em] text-stone">
                Brands I&rsquo;ve worked with
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {BRANDS.map((b) => (
                  <span
                    key={b}
                    className="rounded-full border border-amber-faint px-4 py-2 font-mono-stage text-[13px] uppercase tracking-[0.12em] text-ivory/90 transition-colors hover:border-spotlight/40 hover:text-spotlight"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Stats grid — large visual numbers, minimal text */}
          <div className="grid gap-px overflow-hidden rounded-2xl border border-amber-faint bg-amber-faint sm:grid-cols-2">
            {GLANCE_STATS.map((s, i) => (
              <Reveal key={i} delay={(i % 2) * 0.05}>
                <motion.div
                  whileHover={{ y: -2 }}
                  className="group relative h-full bg-stage p-8 transition-colors hover:bg-spotlight/[0.03] sm:p-10"
                >
                  <p className="font-display text-6xl font-semibold leading-[1.05] text-spotlight-gradient sm:text-7xl">
                    <StatValue value={s.value} />
                  </p>
                  <p className="mt-3 font-mono-stage text-[13px] uppercase tracking-[0.12em] text-stone">
                    {s.label}
                  </p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
