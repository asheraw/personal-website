"use client";

import { Mic, PenLine, Camera } from "lucide-react";
import { Reveal, Eyebrow } from "./primitives";
import { useTheme } from "./ThemeProvider";
import { COACHING_INTRO } from "./data";

const TOPICS = [
  { icon: Camera, title: "Confidence on Camera", body: "Know what to say, and stay calm while you say it." },
  { icon: PenLine, title: "Storytelling", body: "Turn your ideas and experiences into stories people remember." },
  { icon: Mic, title: "Presentation Skills", body: "Speak to a room without putting on an act." },
];

const CREDENTIALS = [
  { label: "Trainer at", value: "Nas Academy" },
  { label: "Won multiple times", value: "Trainer of the Month" },
  { label: "For companies", value: "Workshops and training" },
  { label: "One-to-one", value: "Founders and creators" },
];

export function CoachingSection() {
  const { theme } = useTheme();
  return (
    <section
      id="coaching"
      className="relative overflow-hidden border-t border-amber-faint bg-stage px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 50% 50% at 20% 30%, rgba(217,152,70,0.10) 0%, transparent 60%)",
        }}
      />

      <div className="relative mx-auto max-w-[1500px]">
        <Reveal>
          <Eyebrow index="01" label="Coaching" />
        </Reveal>

        {/* Chapter head + visual */}
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          {/* Visual side panel — first on desktop */}
          <Reveal delay={0.05} className="order-2 lg:order-1">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-amber-faint">
              <img
                src="/asher/coaching-workshop.jpg"
                alt="Asher Aw speaking to a full room at a speakers event in 2024"
                className="h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    theme === "dark"
                      ? "linear-gradient(180deg, rgba(10,8,7,0.0) 40%, rgba(10,8,7,0.7) 100%)"
                      : "linear-gradient(180deg, rgba(250,246,238,0.0) 40%, rgba(250,246,238,0.7) 100%)",
                }}
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                <p className="font-mono-stage text-[10px] uppercase tracking-[0.25em] text-spotlight/80">
                  Speaking at an event, 2024
                </p>
              </div>
            </div>

            {/* Credentials strip below image */}
            <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-amber-faint bg-amber-faint">
              {CREDENTIALS.map((c) => (
                <div key={c.label} className="bg-stage p-4">
                  <p className="font-mono-stage text-[9px] uppercase tracking-[0.22em] text-stone/60">
                    {c.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ivory">{c.value}</p>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Text */}
          <Reveal delay={0.1} className="order-1 lg:order-2">
            <h2 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ivory sm:text-5xl lg:text-6xl">
              I Help You Speak With Confidence, as Yourself
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-stone/85 sm:text-lg">
              {COACHING_INTRO}
            </p>
          </Reveal>
        </div>

        {/* Topics grid */}
        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {TOPICS.map((topic, i) => (
            <Reveal key={topic.title} delay={(i % 4) * 0.05}>
              <div className="group relative h-full overflow-hidden rounded-2xl border border-amber-faint bg-stage/40 p-6 transition-all hover:-translate-y-1 hover:border-spotlight/40 hover:bg-spotlight/[0.03]">
                <div className="mb-4 flex items-center justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-spotlight/30 bg-spotlight/5 text-spotlight">
                    <topic.icon size={18} />
                  </div>
                  <span className="font-mono-stage text-[10px] uppercase tracking-[0.22em] text-stone/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h4 className="font-display text-lg font-semibold text-ivory transition-colors group-hover:text-spotlight">
                  {topic.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-stone/75">
                  {topic.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.05}>
          <a
            href="/services"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-amber-faint px-6 py-3 font-mono-stage text-xs uppercase tracking-[0.2em] text-ivory transition-colors hover:border-spotlight/50 hover:text-spotlight"
          >
            See everything I can help with
          </a>
        </Reveal>
      </div>
    </section>
  );
}
