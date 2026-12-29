"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { Reveal, Eyebrow, StatValue } from "./primitives";
import { STAGE_PHOTOS, STAGE_STATS } from "./data";

export function StageSection() {
  return (
    <section id="stage" className="relative overflow-hidden border-t border-amber-faint bg-stage px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="pointer-events-none absolute inset-0" aria-hidden style={{ background: "radial-gradient(ellipse 50% 50% at 80% 30%, rgba(240,184,101,0.10) 0%, transparent 60%)" }} />
      <div className="relative mx-auto max-w-[1500px]">
        <Reveal><Eyebrow index="03" label="Theatre" /></Reveal>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
          <Reveal delay={0.05}>
            <h2 className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ivory sm:text-5xl lg:text-6xl text-balance">The Stage Helped to Shape Me</h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-foreground/85 sm:text-lg">I&rsquo;ve been acting for more than 20 years, many of them in Christian theatre productions. I play roles with real feeling, in stories that mean something. I&rsquo;ve also directed church drama productions since 2014.</p>
            <div className="mt-8 max-w-2xl border-l-2 border-spotlight pl-5 sm:pl-6">
              <h3 className="font-display text-2xl font-semibold text-ivory sm:text-3xl">Playing Jesus since 2015</h3>
              <p className="mt-2 text-base leading-relaxed text-foreground/85 sm:text-lg">I still play Jesus in Easter productions today. The photo here is from Easter 2026.</p>
              <a href="https://www.youtube.com/watch?v=9JMw49sn2qg" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-base text-ivory underline decoration-spotlight/50 underline-offset-4 transition-colors hover:text-spotlight">Watch my first performance as Jesus <ExternalLink size={16} /></a>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-amber-faint">
              <img src="/asher/stage-cross-2026.jpg" alt="Asher Aw as Jesus on the cross, lit from behind, Easter 2026" className="h-full w-full object-cover" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(10,8,7,0.0) 40%, rgba(10,8,7,0.7) 100%)" }} />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                <p className="font-mono-stage text-[13px] uppercase tracking-[0.12em] text-[#f0b865]">Jesus · Easter 2026</p>
              </div>
            </div>
          </Reveal>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-amber-faint bg-amber-faint sm:grid-cols-4">
          {STAGE_STATS.map((stat, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <div className="h-full bg-stage p-6 sm:p-8">
                <p className="font-display text-3xl font-semibold text-spotlight-gradient sm:text-4xl text-balance"><StatValue value={stat.value} /></p>
                <p className="mt-2 font-mono-stage text-[13px] uppercase tracking-[0.12em] text-stone">{stat.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-16">
          <Reveal>
            <h3 className="mb-6 font-display text-2xl font-semibold text-ivory sm:text-3xl">Some of My Roles</h3>
          </Reveal>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {STAGE_PHOTOS.map((p, i) => {
              const card = (
                <>
                  <div className="aspect-square overflow-hidden rounded-2xl border border-amber-faint">
                    <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <p className="mt-3 font-display text-lg font-semibold text-ivory transition-colors group-hover:text-spotlight">{p.role}</p>
                  <p className="mt-0.5 text-base text-stone">{p.production}</p>
                </>
              );
              return (
                <Reveal key={p.src} delay={i * 0.05}>
                  {p.href ? <a href={p.href} className="group block">{card}</a> : <div className="group">{card}</div>}
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
