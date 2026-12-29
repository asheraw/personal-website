import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { PortableText } from "@portabletext/react";
import { urlFor } from "@/sanity/lib/image";
import { sanityFetch } from "@/sanity/lib/live";
import { writeClient } from "@/sanity/lib/write-client";
import { PAGE_BY_SLUG_QUERY } from "@/sanity/lib/queries";
import { createPostBodyComponents } from "@/components/asher/blog/portableTextComponents";
import { extractH2Checkpoints } from "@/lib/portableText";
import { resolveAreas, type ImageArea } from "@/lib/imageAreas";
import { ImageAreaLinks } from "@/components/asher/blog/ImageAreaLinks";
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
  heroImage?: { asset?: { _ref: string }; alt?: string; areas?: ImageArea[] };
  body?: unknown;
  feedbackSheetsNote?: string;
  feedbackSheets?: { _key: string; alt?: string; url?: string }[];
};

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function getPage(slug: string) {
  // On a local machine, show unpublished changes, same as /link. Visitors only ever get published content.
  if (process.env.NODE_ENV === "development") {
    return writeClient.withConfig({ perspective: "drafts" }).fetch<Page | null>(PAGE_BY_SLUG_QUERY, { slug });
  }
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
  const baseComponents = createPostBodyComponents(new Map(headings.map((h) => [h.key, h.id])), headings);
  const postBodyComponents = {
    ...baseComponents,
    types: {
      ...baseComponents.types,
      // Section lines run edge to edge on pages. <main> clips the scrollbar's width.
      divider: () => <hr className="clear-both my-12 ml-[calc(50%-50vw)] w-screen border-amber-faint" />,
    },
  };
  const heroAreas = resolveAreas(page.heroImage?.areas, headings);

  return (
    <main id="main-content" className="relative min-h-screen overflow-x-clip bg-stage px-5 pt-28 pb-24 text-ivory sm:px-8 sm:pt-32">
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
            <ImageAreaLinks areas={heroAreas} />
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
