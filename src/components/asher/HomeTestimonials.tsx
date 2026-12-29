"use client";

import { Reveal, Eyebrow } from "./primitives";
import { FeedbackCard, LinkedInCard } from "./TestimonialCards";

// Word-for-word from the testimonials on /services (Sanity). "…" marks where
// a longer one was shortened. If one changes there, change it here too.
const photo = (id: string) => `https://cdn.sanity.io/images/oj9eajjd/production/${id}-400x400.jpg?w=96&h=96&auto=format`;

type Quote =
  | { kind: "linkedin"; name: string; headline?: string; photo: string; text: string; highlights: string[] }
  | { kind: "feedback"; name?: string; label?: string; text: string; highlights: string[] };

// Three columns on desktop, one row to swipe on phones and tablets.
const COLUMNS: Quote[][] = [
  [
    {
      kind: "linkedin",
      name: "Paulina Castañon",
      photo: photo("f788dcdef48a1c54fcafb85c4e0cd37a30d55e35"),
      text: "I had the privilege of being trained by Asher Aw at NAS Academy, and I can't recommend him enough.\n\nAsher's coaching style is not only informative but also incredibly supportive. He knows how to bring out the best in his students, helping them build confidence and excel in the world of video content creation. …",
      highlights: ["helping them build confidence and excel in the world of video content creation"],
    },
    { kind: "feedback", text: "I love his energy through the classes and patience to help us work out our scripts & how to use the editing app. He takes the time to help us improve. Great job, Asher!!", highlights: ["help us work out our scripts"] },
    { kind: "feedback", label: "Live training comment", text: "Thanks to you and my mentor to help me go LIVE and clear my doubts", highlights: ["go LIVE and clear my doubts"] },
    { kind: "feedback", text: "Asher opened up the possibilites I have for research beyond what I was doing. The1:1 was so helpful and worth its weight in gold.", highlights: ["worth its weight in gold"] },
  ],
  [
    {
      kind: "linkedin",
      name: "Rose Mumitsi",
      headline: "Leadership Multiplication Systems Architect",
      photo: photo("be32e5423c3613fa9a3b89269289f0767b1d3464"),
      text: "It's rare to find a technical session that is as entertaining as it is incisive. … Beyond his superb \"radio voice\" and stage presence, Asher provides deep technical insights that help you show up with confidence. …",
      highlights: ["help you show up with confidence"],
    },
    { kind: "feedback", text: "Asher you have a standing ovation from me for today's session. I understood today things that I could not figure out for months.", highlights: ["I understood today things that I could not figure out for months."] },
    { kind: "feedback", text: "Asher is as always 12/10 and fabulous at what he does. He has been super encouraging and patient in moulding our storytelling and technical skills. …", highlights: ["patient in moulding our storytelling and technical skills"] },
    {
      kind: "linkedin",
      name: "Su Lee Chong",
      headline: "Diabetes Reversal Method",
      photo: photo("62fbd0efb63aa33152e8b7c7227f073e6d2e0de0"),
      text: "I attended a training by Asher on how to conduct live video as a way to grow our business. The training was well structured, full of valuable information that one can implement immediately. He is the go to resource in this area.",
      highlights: ["full of valuable information that one can implement immediately"],
    },
  ],
  [
    {
      kind: "linkedin",
      name: "Hema Rajesh",
      headline: "Digital Designer | Content Creator",
      photo: photo("cec5c4f9f57b3855883ead8cdcab24206b14f0df"),
      text: "I had the pleasure of being trained by Asher at Nas Academy. … Asher has demonstrated an impressive ability to help individuals confidently create short-form video content. …",
      highlights: ["help individuals confidently create short-form video content"],
    },
    { kind: "feedback", text: "He makes it a point to draw out the quieter participants and gets them involved and engaged. Great work!", highlights: ["draw out the quieter participants"] },
    {
      kind: "linkedin",
      name: "Ricardo Communod",
      headline: "APAC Marketing Leader",
      photo: photo("4f671dc69521a25dc9fdbb8cf3db17a8ad1ce7e8"),
      text: "… His expert management of lesson flow and the invaluable extra office hours he provided were life-changing. Asher's readiness to answer our every query helped us master AI concepts in ways I never thought possible. …",
      highlights: ["the invaluable extra office hours he provided were life-changing"],
    },
    { kind: "feedback", name: "Sheli Bowman", label: "Live training comment", text: "Great value. Thanks from Hong Kong! We've created funnels for years and still learned from Asher!", highlights: ["still learned from Asher"] },
  ],
];

export function HomeTestimonials() {
  return (
    <section id="testimonials" className="relative overflow-hidden border-t border-amber-faint bg-stage px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="relative mx-auto max-w-[1500px]">
        <Reveal>
          <Eyebrow index="02" label="Feedback" />
          <h2 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ivory sm:text-5xl lg:text-6xl text-balance">What People I&rsquo;ve Trained Say</h2>
        </Reveal>
        {/* One Reveal for all cards, so the next card peeks in on phones and shows the row swipes. */}
        <Reveal className="-mx-5 mt-12 flex snap-x scroll-px-5 items-start gap-4 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
          {COLUMNS.map((col, i) => (
            <div key={i} className="contents lg:block">
              {col.map((q) => (
                <div key={q.text} className="w-[80vw] max-w-sm shrink-0 snap-start lg:w-auto lg:max-w-none">
                  {q.kind === "linkedin" ? (
                    <div className="mb-5">
                      <LinkedInCard
                        photo={<img src={q.photo} alt={q.name} width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-full object-cover" />}
                        name={q.name}
                        headline={q.headline}
                        text={q.text}
                        highlights={q.highlights}
                      />
                    </div>
                  ) : (
                    <FeedbackCard text={q.text} highlights={q.highlights} name={q.name} label={q.label} />
                  )}
                </div>
              ))}
            </div>
          ))}
        </Reveal>
        <a href="/services" className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-faint px-6 py-3 font-mono-stage text-[13px] uppercase tracking-[0.2em] text-ivory transition-colors hover:border-spotlight/50 hover:text-spotlight">Read more feedback</a>
      </div>
    </section>
  );
}
