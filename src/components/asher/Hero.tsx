"use client";

import { motion } from "framer-motion";
import { SpotlightBeam } from "./primitives";
import { useTheme } from "./ThemeProvider";
import { track } from "@/lib/analytics";

export function Hero({ latestPost }: { latestPost: { title: string; slug: string } | null }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-stage px-5 pb-16 pt-20 sm:px-8 lg:px-12 lg:pb-0">
      <div className="absolute inset-0 bg-grid-paper opacity-60" aria-hidden />
      <SpotlightBeam />
      <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.08] mix-blend-overlay" aria-hidden />
      <div className="pointer-events-none absolute left-5 top-20 hidden font-mono-stage text-[10px] uppercase tracking-[0.3em] text-stone/60 sm:left-8 sm:block lg:left-12">Based in Singapore</div>
      <div className="pointer-events-none absolute right-5 top-20 hidden font-mono-stage text-[10px] uppercase tracking-[0.3em] text-stone/60 sm:right-8 sm:block lg:right-12">asheraw.com</div>
      <div className="relative z-10 mx-auto w-full max-w-[1500px]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <div>
            <p className="mb-4 font-mono-stage text-xs uppercase tracking-[0.32em] text-spotlight/80">Asher Aw · Singapore</p>
            <h1 className="font-display text-[10vw] font-semibold leading-[0.95] tracking-[-0.01em] text-ivory pr-2 sm:text-[8vw] lg:text-[clamp(48px,6.2vw,96px)]">
              An actor who<br />
              <span className="italic font-medium text-spotlight-gradient">teaches.</span><br />
              <span className="font-medium text-ivory">A teacher</span><br />
              who{" "}
              <span className="italic font-medium text-spotlight-gradient">acts.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-foreground/85 sm:text-lg">
              I&rsquo;m a theatre actor, communications coach and storyteller in Singapore. I&rsquo;ve spent 20+ years on stage and 15+ years in marketing. I believe{" "}
              <span className="text-spotlight font-medium">everyone has a story worth telling</span>, and you don&rsquo;t have to be loud to tell it.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="https://wa.me/6591881944" target="_blank" rel="noreferrer" onClick={() => track({ action: "whatsapp_click", category: "contact", label: "hero" })} className="group inline-flex items-center gap-2 rounded-full bg-spotlight px-6 py-3 font-mono-stage text-xs uppercase tracking-[0.2em] text-stage transition-transform hover:scale-[1.03]">WhatsApp Me</a>
              <a href="/blog" onClick={() => track({ action: "nav_click", category: "navigation", label: "hero_blog" })} className="inline-flex items-center gap-2 rounded-full border border-amber-faint px-6 py-3 font-mono-stage text-xs uppercase tracking-[0.2em] text-ivory transition-colors hover:border-spotlight/50 hover:text-spotlight">Read My Blog</a>
            </div>
            {latestPost && (
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-stone/80">
                Newest post:{" "}
                <a href={`/blog/${latestPost.slug}`} onClick={() => track({ action: "nav_click", category: "navigation", label: "hero_latest_post" })} className="text-ivory underline decoration-spotlight/50 underline-offset-4 transition-colors hover:text-spotlight">{latestPost.title}</a>
              </p>
            )}
          </div>
          <motion.div initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.1 }} className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
            <button type="button" onClick={() => { track({ action: "theme_toggle", category: "ui", label: theme === "dark" ? "dark_to_light" : "light_to_dark" }); toggleTheme(); }} className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border border-amber-faint text-left transition-all hover:border-spotlight/50" aria-label={theme === "dark" ? "Turn on the lights" : "Turn off the lights"} title={theme === "dark" ? "Turn on the lights" : "Turn off the lights"}>
              <img src="/asher/stage-jesus-2026.jpg" alt="Asher Aw on stage as Jesus speaking with a kneeling woman, Easter 2026" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 transition-opacity" style={{ background: theme === "dark" ? "linear-gradient(180deg, rgba(10,8,7,0.0) 0%, rgba(10,8,7,0.25) 60%, rgba(10,8,7,0.85) 100%)" : "linear-gradient(180deg, rgba(250,246,238,0.0) 0%, rgba(250,246,238,0.15) 60%, rgba(250,246,238,0.65) 100%)" }} />
              <div className="absolute inset-x-0 top-6 flex flex-col items-center gap-1.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-spotlight/40 bg-stage/70 px-3 py-1.5 font-mono-stage text-[10px] uppercase tracking-[0.22em] text-spotlight backdrop-blur-sm transition-all group-hover:bg-spotlight group-hover:text-stage">
                  {theme === "dark" ? "☀ Turn on the lights" : "☾ Turn off the lights"}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <p className="font-mono-stage text-[10px] uppercase tracking-[0.28em] text-spotlight/80">Easter 2026</p>
                  <p className="mt-1 font-display text-lg italic text-ivory">Playing Jesus</p>
                </div>
                <span className="hidden font-mono-stage text-[10px] uppercase tracking-[0.25em] text-stone/60 sm:inline">On stage</span>
              </div>
              <span className="absolute left-3 top-3 h-5 w-5 border-l border-t border-spotlight/40" />
              <span className="absolute right-3 top-3 h-5 w-5 border-r border-t border-spotlight/40" />
              <span className="absolute left-3 bottom-3 h-5 w-5 border-b border-l border-spotlight/40" />
              <span className="absolute right-3 bottom-3 h-5 w-5 border-b border-r border-spotlight/40" />
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
