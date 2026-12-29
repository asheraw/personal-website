"use client";

import { Reveal, Eyebrow } from "./primitives";
import { FeedbackCard, LinkedInCard } from "./TestimonialCards";

// Word-for-word from the testimonials on /services (Sanity). "…" marks where
// a longer one was shortened. If one changes there, change it here too.
const photo = (id: string) => `https://cdn.sanity.io/images/oj9eajjd/production/${id}-400x400.jpg?w=96&h=96&auto=format`;

const PEOPLE = [
  {
    name: "Paulina Castañon",
    photo: photo("f788dcdef48a1c54fcafb85c4e0cd37a30d55e35"),
    text: "I had the privilege of being trained by Asher Aw at NAS Academy, and I can't recommend him enough.\n\nAsher's coaching style is not only informative but also incredibly supportive. He knows how to bring out the best in his students, helping them build confidence and excel in the world of video content creation. …",
    highlights: ["helping them build confidence and excel in the world of video content creation"],
  },
  {
    name: "Su Lee Chong",
    headline: "Diabetes Reversal Method",
    photo: photo("62fbd0efb63aa33152e8b7c7227f073e6d2e0de0"),
    text: "I attended a training by Asher on how to conduct live video as a way to grow our business. The training was well structured, full of valuable information that one can implement immediately. He is the go to resource in this area.",
    highlights: ["full of valuable information that one can implement immediately"],
  },
  {
    name: "Hema Rajesh",
    headline: "Digital Designer | Content Creator",
    photo: photo("cec5c4f9f57b3855883ead8cdcab24206b14f0df"),
    text: "I had the pleasure of being trained by Asher at Nas Academy. … Asher has demonstrated an impressive ability to help individuals confidently create short-form video content. …",
    highlights: ["help individuals confidently create short-form video content"],
  },
];

const CLASS_FEEDBACK = [
  { text: "Asher you have a standing ovation from me for today's session. I understood today things that I could not figure out for months.", highlights: ["I understood today things that I could not figure out for months."] },
  { text: "He makes it a point to draw out the quieter participants and gets them involved and engaged. Great work!", highlights: ["draw out the quieter participants"] },
  { text: "Asher was interactive and made me feel included", highlights: ["made me feel included"] },
];

export function HomeTestimonials() {
  return (
    <section id="testimonials" className="relative overflow-hidden border-t border-amber-faint bg-stage px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="relative mx-auto max-w-[1500px]">
        <Reveal>
          <Eyebrow index="02" label="Feedback" />
          <h2 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ivory sm:text-5xl lg:text-6xl text-balance">What People I&rsquo;ve Trained Say</h2>
        </Reveal>
        <div className="mt-12 grid items-start gap-5 lg:grid-cols-3">
          {PEOPLE.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.05}>
              <LinkedInCard
                photo={<img src={p.photo} alt={p.name} width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-full object-cover" />}
                name={p.name}
                headline={p.headline}
                text={p.text}
                highlights={p.highlights}
              />
            </Reveal>
          ))}
        </div>
        <div className="mt-5 grid items-start gap-x-5 lg:grid-cols-3">
          {CLASS_FEEDBACK.map((f, i) => (
            <Reveal key={f.text} delay={i * 0.05}>
              <FeedbackCard text={f.text} highlights={f.highlights} />
            </Reveal>
          ))}
        </div>
        <a href="/services" className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-faint px-6 py-3 font-mono-stage text-[13px] uppercase tracking-[0.2em] text-ivory transition-colors hover:border-spotlight/50 hover:text-spotlight">Read more feedback</a>
      </div>
    </section>
  );
}
