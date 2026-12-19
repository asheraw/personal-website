import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { PortableText } from "@portabletext/react";
import { urlFor } from "@/sanity/lib/image";
import { sanityFetch } from "@/sanity/lib/live";
import { PAGE_BY_SLUG_QUERY } from "@/sanity/lib/queries";
import { createPostBodyComponents } from "@/components/asher/blog/portableTextComponents";
import { extractH2Checkpoints } from "@/lib/portableText";
import { Testimonials } from "@/components/asher/Testimonials";

// A generic content page living directly at the site root
// (asheraw.com/<slug>) -- Studio's `page` document type (pageType.ts).
// This only ever renders when no more specific route matches the same
// segment first: Next.js always resolves a literal folder (blog, connect,
// link, privacy, studio, api) before falling back to this catch-all, so
// nothing here can shadow an existing page -- pageType.ts's own slug
// validation blocks the reverse case (a new Page trying to claim an
// already-real route) at the Studio end instead.

const SITE_URL = "https://asheraw.com";

type Page = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  seoTitle?: string;
  noIndex?: boolean;
  heroImage?: { asset?: { _ref: string }; alt?: string };
  body?: unknown;
  feedbackSheetsNote?: string;
  feedbackSheets?: { _key: string; alt?: string; url?: string }[];
};

// Clickable panels over a page's top image, as % of the image (left, top, width, height). Panel N jumps to
// the page's Nth h2, so renaming a heading never breaks it; reordering headings would. Currently only the
// Services image ("Work with Asher": 3 x 2 panels, same order as the sections below it).
const HERO_HOTSPOTS: Record<string, { x: number; y: number; w: number; h: number }[]> = {
  services: [
    { x: 3.9, y: 20.1, w: 29.7, h: 34.8 },
    { x: 35.1, y: 20.1, w: 29.8, h: 34.8 },
    { x: 66.4, y: 20.1, w: 29.7, h: 34.8 },
    { x: 3.9, y: 59.1, w: 29.7, h: 34.6 },
    { x: 35.1, y: 59.1, w: 29.8, h: 34.6 },
    { x: 66.4, y: 59.1, w: 29.7, h: 34.6 },
  ],
};

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function getPage(slug: string) {
  const { data } = await sanityFetch({ query: PAGE_BY_SLUG_QUERY, params: { slug } });
  return data as Page | null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};

  const title = page.seoTitle || page.title;
  const description = page.excerpt || undefined;
  const url = `${SITE_URL}/${page.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: page.noIndex ? { index: false, follow: true } : undefined,
    openGraph: { type: "website", url, title, description },
    twitter: { card: "summary", title, description },
  };
}

export default async function StaticPage({ params }: PageProps) {
  const { slug } = await params;
  const page = await getPage(slug);

  if (!page) {
    notFound();
  }

  // h2s get anchor ids (e.g. /services#acting-on-stage) the same way blog posts do.
  const headings = extractH2Checkpoints(page.body);
  const postBodyComponents = createPostBodyComponents(new Map(headings.map((h) => [h.key, h.id])), headings);
  const hotspots = HERO_HOTSPOTS[page.slug] ?? [];

  return (
    <main id="main-content" className="relative min-h-screen bg-stage px-5 pt-28 pb-24 text-ivory sm:px-8 sm:pt-32">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{ background: "radial-gradient(ellipse 70% 45% at 50% 0%, rgba(240,184,101,0.12) 0%, transparent 60%)" }}
      />
      <div className="relative mx-auto max-w-3xl">
        {page.heroImage?.asset && (
          <div className="relative">
            <Image
              src={urlFor(page.heroImage).width(1600).url()}
              alt={page.heroImage.alt || page.title}
              width={1600}
              height={900}
              priority
              sizes="(min-width: 768px) 768px, 100vw"
              className="h-auto w-full rounded-2xl border border-amber-faint"
            />
            {hotspots.map((spot, i) =>
              headings[i] ? (
                <a
                  key={headings[i].id}
                  href={`#${headings[i].id}`}
                  aria-label={headings[i].text}
                  title={headings[i].text}
                  className="absolute rounded-sm outline-none ring-spotlight transition hover:bg-spotlight/10 hover:ring-2 focus-visible:ring-2"
                  style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}%`, height: `${spot.h}%` }}
                />
              ) : null,
            )}
          </div>
        )}
        <h1 className={page.heroImage?.asset ? "sr-only" : "font-display text-4xl font-semibold tracking-[-0.01em] text-ivory sm:text-5xl"}>
          {page.title}
        </h1>
        {Array.isArray(page.body) && page.body.length > 0 && (
          <div className="prose-invert mt-10 space-y-6 text-base leading-8 text-ivory/90">
            <PortableText value={page.body as never} components={postBodyComponents} />
          </div>
        )}
      </div>
      {page.feedbackSheets && page.feedbackSheets.length > 0 && <Testimonials note={page.feedbackSheetsNote} sheets={page.feedbackSheets} />}
    </main>
  );
}
