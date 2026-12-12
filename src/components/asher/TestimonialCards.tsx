import type { ReactNode } from "react";

// Two testimonial card looks, shared by /services (Testimonials.tsx) and the
// blog's Quote Grid block ("Feedback form" and "LinkedIn" layouts).
// `highlights` are exact phrases from the text to colour, like Asher's own
// highlighter marks on the original screenshots.

function withHighlights(text: string, highlights: string[], markClass: string): ReactNode[] {
  const phrases = highlights.map((h) => h.trim()).filter(Boolean);
  if (!phrases.length) return [text];
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return text.split(new RegExp(`(${escaped.join("|")})`, "g")).map((part, i) =>
    phrases.includes(part) ? (
      <mark key={i} className={markClass}>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function FeedbackCard({ text, highlights = [], label, name }: { text: string; highlights?: string[]; label?: string; name?: string }) {
  return (
    <figure className="mb-5 break-inside-avoid rounded-lg border border-black/10 bg-[#fbf8f1] p-5 text-left text-[#2a2520] shadow-sm">
      <figcaption className="mb-3 text-[11px] font-medium uppercase tracking-wider text-[#8a8174]">
        {name ? (label ? `${name} · ${label}` : name) : label || "Anonymous · post-class feedback form"}
      </figcaption>
      <blockquote className="text-[15px] leading-7">
        {withHighlights(
          text,
          highlights,
          "rounded-sm bg-[linear-gradient(transparent_40%,rgba(250,214,60,0.75)_40%,rgba(250,214,60,0.75)_92%,transparent_92%)] px-0.5 text-inherit",
        )}
      </blockquote>
    </figure>
  );
}

export function LinkedInCard({
  photo,
  name,
  headline,
  text,
  highlights = [],
}: {
  photo: ReactNode;
  name: string;
  headline?: string;
  text: string;
  highlights?: string[];
}) {
  return (
    <figure className="rounded-lg border border-white/10 bg-[#1b1f23] p-5 text-left text-[#e9e9e9]">
      <figcaption className="flex gap-3">
        {photo}
        <span className="min-w-0">
          <span className="block font-semibold text-white">{name}</span>
          {headline && <span className="block text-xs leading-5 text-white/70">{headline}</span>}
        </span>
      </figcaption>
      <blockquote className="mt-4 space-y-3 text-sm leading-6">
        {text.split(/\n\s*\n/).map((p, i) => (
          <p key={i}>{withHighlights(p, highlights, "bg-transparent font-medium text-[#f5dd4b]")}</p>
        ))}
      </blockquote>
    </figure>
  );
}
