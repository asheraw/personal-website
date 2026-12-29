"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { ExternalIcon } from "@/components/asher/ExternalIcon";
import { Reveal, Eyebrow } from "./primitives";
import { JESUS_RECORDINGS, STAGE_PHOTOS } from "./data";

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
            <div id="jesus" className="mt-8 max-w-2xl scroll-mt-28 border-l-2 border-spotlight pl-5 sm:pl-6">
              <h3 className="font-display text-2xl font-semibold text-ivory sm:text-3xl">Playing Jesus since 2015</h3>
              <p className="mt-2 text-base leading-relaxed text-foreground/85 sm:text-lg">I still play Jesus in Easter productions today.</p>
              <p className="mt-4 text-base text-foreground/85 sm:text-lg">Watch my performances as Jesus:</p>
              <ul className="mt-1 flex flex-wrap gap-x-4">
                {JESUS_RECORDINGS.map((r) => (
                  <li key={r.year}>
                    <a href={`https://www.youtube.com/watch?v=${r.videoId}`} target="_blank" rel="noreferrer" aria-label={`Watch Easter ${r.year} on YouTube (opens in a new window)`} className="inline-block py-2 text-base text-ivory underline decoration-spotlight/50 underline-offset-4 transition-colors hover:text-spotlight">{r.year}<ExternalIcon /></a>
                  </li>
                ))}
              </ul>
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
        <div id="roles" className="mt-16 scroll-mt-28">
          <Reveal>
            <h3 className="mb-6 font-display text-2xl font-semibold text-ivory sm:text-3xl">Some of My Roles</h3>
          </Reveal>
          {/* One Reveal for the whole row: per-card ones hide the peeking card that shows phones it swipes. */}
          <Reveal className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-x-4 sm:gap-y-8 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6">
            {STAGE_PHOTOS.map((p) => {
              const external = p.href?.startsWith("http");
              const card = (
                <>
                  <div className="relative aspect-square overflow-hidden rounded-2xl border border-amber-faint">
                    <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    {external && (
                      <span className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0a0807]/75 text-[#f5efe4] transition-colors group-hover:text-[#f0b865]">
                        <ExternalLink size={16} aria-hidden />
                        <span className="sr-only">Watch on YouTube (opens in a new window)</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-3 font-display text-lg font-semibold text-ivory transition-colors group-hover:text-spotlight">{p.role}</p>
                  <p className="mt-0.5 text-base text-stone">{p.production}</p>
                </>
              );
              return (
                <div key={p.src} className="w-[38vw] shrink-0 snap-start sm:w-auto">
                  {p.href ? <a href={p.href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} className="group block">{card}</a> : <div className="group">{card}</div>}
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
