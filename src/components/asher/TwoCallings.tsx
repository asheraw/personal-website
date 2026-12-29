"use client";

import { motion } from "framer-motion";
import { Reveal, Eyebrow } from "./primitives";
import { Drama, GraduationCap, ArrowRight } from "lucide-react";
import { CyclingCallingWord } from "./CyclingCallingWord";

// Placed on this section's own headline rather than the hero -- the hero's
// "An actor who teaches. A teacher who acts." reads as an instant mirror
// when both halves show at once, and animating that away in favor of a
// slower one-at-a-time reveal would have cost more than it added. This
// section's "many roles" framing is a more natural fit for cycling, since
// it's literally about the plurality of roles rather than a two-way
// mirror. See CyclingCallingWord.tsx for the effect itself.

export function TwoCallings() {
  return (
    <section
      id="two-callings"
      className="relative overflow-hidden border-t border-amber-faint bg-stage px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 100%, rgba(217,152,70,0.10) 0%, transparent 60%)",
        }}
      />

      <div className="relative mx-auto max-w-[1500px]">
        <Reveal>
          <div className="flex flex-col gap-6 border-b border-amber-faint pb-12">
            <Eyebrow index="05" label="Two Callings, One Story" />
            <h2 className="max-w-5xl font-display text-4xl font-semibold leading-[1.15] tracking-[-0.02em] text-ivory sm:text-5xl lg:text-7xl">
              {/* Forced break on mobile only: without it, "Asher is a
              Storyteller" wraps to two lines while shorter words like
              "Asher is an Actor" fit on one -- the headline's own height
              changing based on which word happens to be showing pushes
              every section below it up and down as the word cycles. A
              fixed break makes the height constant on mobile regardless
              of word length. Desktop has enough width that every
              combination already fits on one line, so no break there. */}
              Asher is<br className="sm:hidden" /> <CyclingCallingWord withArticle wordClassName="italic text-spotlight-gradient" />
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-stone/85 sm:text-lg">
              Many roles, one craft. Each role sharpens the other.
            </p>
          </div>
        </Reveal>

        {/* Two-callings visual diagram */}
        <div className="mt-12 grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
          <Reveal>
            <div className="group relative overflow-hidden rounded-2xl border border-amber-faint bg-stage/40 p-8 transition-all hover:border-spotlight/40">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-spotlight/30 bg-spotlight/5 text-spotlight">
                <Drama size={22} />
              </div>
              <p className="font-mono-stage text-[10px] uppercase tracking-[0.25em] text-spotlight/80">
                Calling 01
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-ivory sm:text-3xl">
                The Stage
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-stone/75">
                Over 20 years of theatre. Easter productions as Jesus. Live
                audiences, ensemble work, directing — performance as an act of
                service.
              </p>
            </div>
          </Reveal>

          {/* Connector */}
          <Reveal delay={0.05}>
            <div className="flex items-center justify-center py-4 lg:py-0">
              <div className="relative flex h-px w-full items-center justify-center bg-gradient-to-r from-transparent via-spotlight/40 to-transparent lg:w-24">
                <span className="absolute flex h-10 w-10 items-center justify-center rounded-full border border-spotlight/40 bg-stage font-display text-base font-semibold text-spotlight">
                  <span className="hidden lg:block">&amp;</span>
                  <ArrowRight size={14} className="lg:hidden" />
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="group relative overflow-hidden rounded-2xl border border-amber-faint bg-stage/40 p-8 transition-all hover:border-spotlight/40">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-spotlight/30 bg-spotlight/5 text-spotlight">
                <GraduationCap size={22} />
              </div>
              <p className="font-mono-stage text-[10px] uppercase tracking-[0.25em] text-spotlight/80">
                Calling 02
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-ivory sm:text-3xl">
                To Serve
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-stone/75">
                Fifteen years of marketing. Current trainer at Nas Academy.
                Corporate workshops, 1:1 coaching — serving through the
                practical, teachable side of communication.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Single conviction line — replaces the 3 parallels blocks */}
        <Reveal delay={0.1}>
          <div className="mt-12 mx-auto max-w-3xl text-center">
            <p className="font-display text-2xl italic leading-snug text-ivory sm:text-3xl">
              &ldquo;Whether it&rsquo;s a thousand-seat hall or a one-to-one
              Zoom call, it&rsquo;s the same calling — to serve.{" "}
              <span className="text-spotlight-gradient not-italic font-medium">
                Presenting all I have, as authentically as I can.
              </span>
              &rdquo;
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
