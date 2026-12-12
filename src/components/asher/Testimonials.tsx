// Testimonials for /services: anonymous post-class feedback-form answers
// (Nas Academy classes) and LinkedIn recommendations. Quotes are verbatim,
// typos included -- don't tidy them. Raw sheets live in /public/feedback.

type FormQuote = { text: string; highlight: string };

const FORM_QUOTES: FormQuote[] = [
  { text: "Asher you have a standing ovation from me for today's session. I understood today things that I could not figure out for months.", highlight: "I understood today things that I could not figure out for months." },
  { text: "Super engaging, Asher made a complicated thing for a newbie felt easy.", highlight: "Asher made a complicated thing for a newbie felt easy" },
  { text: "He makes it a point to draw out the quieter participants and gets them involved and engaged. Great work!", highlight: "draw out the quieter participants" },
  { text: "Asher is as always 12/10 and fabulous at what he does. He has been super encouraging and patient in moulding our storytelling and technical skills. Always giving us good constructive feedback and suggestions to improve. Excellent trainer and coach!!", highlight: "patient in moulding our storytelling and technical skills" },
  { text: "Teaching something like video editing on Zoom is very challenging. Asher made it very easy.", highlight: "Asher made it very easy." },
  { text: "Asher opened up the possibilites I have for research beyond what I was doing. The1:1 was so helpful and worth its weight in gold.", highlight: "worth its weight in gold" },
  { text: "Asher should teach more often. He's a greater presenter, very knowledgeable and goes beyond the lesson with more suggestions.", highlight: "goes beyond the lesson with more suggestions" },
  { text: "I love his energy through the classes and patience to help us work out our scripts & how to use the editing app. He takes the time to help us improve. Great job, Asher!!", highlight: "He takes the time to help us improve." },
  { text: "Asher has great diction. Voice like a radio show host", highlight: "Voice like a radio show host" },
  { text: "I enjoyed today's lesson a lot, Asher answered my questions with insightful comments, and it gives me motivation to explore further into content creation.", highlight: "it gives me motivation to explore further into content creation" },
  { text: "Asher is always very patient and attentive, he cares about his students", highlight: "he cares about his students" },
  { text: "You mean a 11/10? this is the most entertaining zoom I've ever attend. Love the energy and engagement !! cant wait for lesson 2.", highlight: "the most entertaining zoom I've ever attend" },
  { text: "Asher was interactive and made me feel included", highlight: "made me feel included" },
];

type Recommendation = { name: string; headline: string; meta: string; paragraphs: string[] };

const RECOMMENDATIONS: Recommendation[] = [
  {
    name: "Rose Mumitsi",
    headline: "Leadership Multiplication Systems Architect | I help Christian business owners and founders build teams that keep running without them | Speaker | Writer of Soul Bites for Leaders",
    meta: "February 10, 2026, Rose was Asher's client",
    paragraphs: [
      "It's rare to find a technical session that is as entertaining as it is incisive. Asher has a gift for making complex marketing concepts stick; his metaphor comparing ad campaigns to dating was brilliant and made the entire process immediately relatable. Beyond his superb \"radio voice\" and stage presence, Asher provides deep technical insights that help you show up with confidence. He turned our fear of advertising into a clear, actionable roadmap. I cannot recommend his sessions highly enough!",
    ],
  },
  {
    name: "Paulina Castañon",
    headline: "Nómada digital y maestra de español. Dirijo un podcast educativo y comparto en LinkedIn consejos para que los profesores de español tengan éxito en sus clases y mantengan a sus alumnos a largo plazo.",
    meta: "November 13, 2023, Paulina and Asher studied together",
    paragraphs: [
      "I had the privilege of being trained by Asher Aw at NAS Academy, and I can't recommend him enough.",
      "Asher's coaching style is not only informative but also incredibly supportive. He knows how to bring out the best in his students, helping them build confidence and excel in the world of video content creation.",
      "If you're looking to upskill in creating engaging video content or need guidance on how to make the most out of your smartphone for this purpose, Asher is the person you should turn to. His expertise is unmatched, and his training can be a game-changer for anyone in the field of public speaking and coaching. Asher Aw is simply the best in the business, plus he is also funny and a great singer!!!",
    ],
  },
  {
    name: "Hema Rajesh",
    headline: "Digital Designer | Content Creator",
    meta: "November 14, 2023, Hema reported to Asher directly",
    paragraphs: [
      "I had the pleasure of being trained by Asher at Nas Academy. He is not only a skilled and knowledgeable trainer but also a versatile and accomplished professional. Asher has demonstrated an impressive ability to help individuals confidently create short-form video content. His expertise in areas such as video marketing, content creation, content planning, social media marketing, and personal branding coaching is truly commendable.",
      "Asher is not only a highly skilled professional but also a personable and dedicated trainer who is genuinely passionate about helping others succeed. I highly recommend Asher to anyone seeking expertise in video content creation, marketing strategy, and overall business development. He won't let you down!",
    ],
  },
  {
    name: "Ricardo Communod",
    headline: "APAC Marketing Leader | I turn strategy and AI into commercial impact | Building stronger teams, better decisions and smarter ways of working",
    meta: "November 15, 2023, Ricardo and Asher studied together",
    paragraphs: [
      "Asher Aw was nothing short of a revelation in the '10x Yourself with AI' course. His expert management of lesson flow and the invaluable extra office hours he provided were life-changing. Asher's readiness to answer our every query helped us master AI concepts in ways I never thought possible. His unwavering dedication to our learning journey was nothing less than extraordinary…",
    ],
  },
  {
    name: "Su Lee Chong",
    headline: "Diabetes Reversal Method",
    meta: "August 5, 2021, Su Lee worked with Asher but they were at different companies",
    paragraphs: [
      "I attended a training by Asher on how to conduct live video as a way to grow our business. The training was well structured, full of valuable information that one can implement immediately. He is the go to resource in this area.",
    ],
  },
];

const SHEET_COUNT = 26;
const LINKEDIN_URL = "https://www.linkedin.com/in/itsAsherAw/details/recommendations/";

function Highlighted({ text, highlight }: FormQuote) {
  const i = text.indexOf(highlight);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-[linear-gradient(transparent_40%,rgba(250,214,60,0.75)_40%,rgba(250,214,60,0.75)_92%,transparent_92%)] px-0.5 text-inherit">
        {highlight}
      </mark>
      {text.slice(i + highlight.length)}
    </>
  );
}

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("");
}

export function Testimonials() {
  return (
    <section aria-labelledby="testimonials" className="relative mx-auto mt-24 max-w-6xl">
      <h2 id="testimonials" className="text-center font-display text-3xl font-semibold tracking-[-0.01em] text-ivory sm:text-4xl">
        What participants said
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-6 text-ivory/70">
        Straight from the anonymous feedback forms after my Nas Academy classes, word for word.
      </p>

      <div className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3">
        {FORM_QUOTES.map((q) => (
          <figure key={q.text} className="mb-5 break-inside-avoid rounded-lg border border-black/10 bg-[#fbf8f1] p-5 text-[#2a2520] shadow-sm">
            <figcaption className="mb-3 text-[11px] font-medium uppercase tracking-wider text-[#8a8174]">
              Anonymous · post-class feedback form
            </figcaption>
            <blockquote className="text-[15px] leading-7">
              <Highlighted {...q} />
            </blockquote>
          </figure>
        ))}
      </div>

      <details className="mt-4 text-center">
        <summary className="cursor-pointer text-sm text-ivory/70 underline underline-offset-4 hover:text-ivory">
          See the original feedback sheets
        </summary>
        <p className="mx-auto mt-4 max-w-xl text-sm text-ivory/60">
          Unedited screenshots of the response sheets. The highlights are mine; co-trainers&apos; names are blacked out.
        </p>
        <div className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {Array.from({ length: SHEET_COUNT }, (_, k) => {
            const src = `/feedback/sheet-${String(k + 1).padStart(2, "0")}.png`;
            return (
              <a key={src} href={src} target="_blank" rel="noopener" className="mb-4 block break-inside-avoid">
                <img src={src} alt={`Original feedback sheet ${k + 1}`} loading="lazy" className="w-full rounded border border-amber-faint bg-white" />
              </a>
            );
          })}
        </div>
      </details>

      <h3 className="mt-20 text-center font-display text-2xl font-semibold text-ivory sm:text-3xl">LinkedIn recommendations</h3>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {RECOMMENDATIONS.map((r) => (
          <figure key={r.name} className="rounded-lg border border-white/10 bg-[#1b1f23] p-5 text-left text-[#e9e9e9]">
            <figcaption className="flex gap-3">
              <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#38434f] text-sm font-semibold text-white">
                {initials(r.name)}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-white">{r.name}</span>
                <span className="block text-xs leading-5 text-white/70">{r.headline}</span>
                <span className="block text-xs leading-5 text-white/50">{r.meta}</span>
              </span>
            </figcaption>
            <blockquote className="mt-4 space-y-3 text-sm leading-6">
              {r.paragraphs.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </blockquote>
          </figure>
        ))}
      </div>
      <p className="mt-6 text-center text-sm">
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-ivory/70 underline underline-offset-4 hover:text-ivory">
          Read every recommendation on LinkedIn
        </a>
      </p>
    </section>
  );
}
