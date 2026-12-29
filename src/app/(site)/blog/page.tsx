import Link from "next/link";
import type { Metadata } from "next";
import { getDefaultSocialImage } from "@/lib/defaultSocialImage";
import { client } from "@/sanity/lib/client";
import { writeClient } from "@/sanity/lib/write-client";
import {
  PAGINATED_POSTS_QUERY,
  POSTS_COUNT_QUERY,
  SEARCH_INDEX_QUERY,
  FEATURED_POST_QUERY,
  BLOG_CATEGORIES_WITH_POSTS_QUERY,
  COMMENT_STATS_QUERY,
  FEATURED_TESTIMONIALS_QUERY,
  START_HERE_POSTS_QUERY,
  type PostSummary,
} from "@/sanity/lib/queries";
import { StartHere, type StartHerePost } from "@/components/asher/blog/StartHere";
import { BlogPostList } from "@/components/asher/blog/BlogPostList";
import { BlogChrome } from "@/components/asher/blog/BlogChrome";
import { BlogSearch, type SearchablePost } from "@/components/asher/blog/BlogSearch";
import { FeaturedPostCard } from "@/components/asher/blog/FeaturedPostCard";
import {
  CommentStatsBadge,
  CommentTestimonialBubble,
  MobileTestimonialCard,
  type CommentStats,
  type Testimonial,
} from "@/components/asher/blog/CommentSocialProof";
import { SketchyPillFrame } from "@/components/asher/blog/SketchyPillFrame";
import { HoverDrawHeadline } from "@/components/asher/blog/HoverDrawHeadline";
import { buildBreadcrumbSchema } from "@/lib/structuredData";

const SITE_URL = "https://asheraw.com";
// Matches BlogPostList's own PAGE_SIZE -- kept as a separate constant here
// (rather than importing a client component's internals into a server
// component) since it's only used once, for the very first page.
const FIRST_PAGE_SIZE = 8;
// Fallbacks only -- used if Site Settings (Studio) has no value set yet,
// e.g. a fresh dataset. The real, editable source is the same siteSettings
// singleton generateMetadata() in the root (site) layout already reads.
const FALLBACK_BLOG_HEADING = "Dig The Mind of Asher";
const FALLBACK_BLOG_TAGLINE =
  "Welcome to my blog, I'm currently going through a revamp so there's many things that are still a Work-In-Progress.";

// The 3 posts a first-time visitor should read, in this order. Titles and images come from Studio;
// a slug that no longer matches a published post is simply left out.
const START_HERE_SLUGS = [
  "camera-cringe-how-to-stop-and-overcome-it",
  "not-ready-to-create-content-start-safely",
  "from-content-burnout-to-content-flow",
];

// Re-check Sanity for new or edited posts at most once per minute,
// instead of only ever showing what existed at the last deploy.
export const revalidate = 3600; // Publish in Studio refreshes pages immediately (api/revalidate); this is only the safety net

const BLOG_TITLE = "Blog";
const BLOG_DESCRIPTION = "Essays, stories, and lessons from Asher Aw — actor, coach, and storyteller.";

export async function generateMetadata(): Promise<Metadata> {
  const image = await getDefaultSocialImage();
  return {
  title: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  // Metadata objects don't deep-merge across nested layouts -- defining
  // `alternates` here without `types` would otherwise silently drop the
  // root layout's rss+xml discovery link on this specific page. Same
  // reasoning applies to `openGraph`/`twitter` below: without setting
  // them explicitly, this page would inherit the root layout's entire
  // openGraph object -- generic site-wide bio description included,
  // identical to what category/tag pages show -- instead of this page's
  // own description.
  openGraph: { type: "website", url: `${SITE_URL}/blog`, title: BLOG_TITLE, description: BLOG_DESCRIPTION, images: [image] },
  twitter: { card: "summary_large_image", title: BLOG_TITLE, description: BLOG_DESCRIPTION, images: [image] },
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": "https://asheraw.com/rss.xml" },
  },
  };
}

export default async function BlogPage() {
  // Only the first page of full summaries (image, comment count, etc.) is
  // fetched here -- BlogPostList fetches the rest itself, on demand, as
  // the reader scrolls or clicks "Load more". The search index is a
  // separate, deliberately unpaginated, much lighter query (see
  // SEARCH_INDEX_QUERY) so search can still find a post that hasn't been
  // scrolled into view yet.
  // Featured post and categories don't depend on pagination, so they're
  // fetched first -- the featured post's own _id then feeds into the
  // exclude filter below, so it doesn't also show up a second time
  // further down the regular feed.
  const [featuredPost, categories, settings, commentStats, testimonials, startHere] = await Promise.all([
    client.fetch<PostSummary | null>(FEATURED_POST_QUERY),
    client.fetch<{ title: string; slug: string; count: number }[]>(BLOG_CATEGORIES_WITH_POSTS_QUERY),
    // On a local machine, show unpublished changes to the intro, same as /link.
    (process.env.NODE_ENV === "development" ? writeClient.withConfig({ perspective: "drafts" }) : client).fetch<{ blogHeading?: string; blogTagline?: string } | null>(
      `*[_type == "siteSettings"][0]{blogHeading, blogTagline}`
    ),
    client.fetch<CommentStats>(COMMENT_STATS_QUERY),
    client.fetch<Testimonial[]>(FEATURED_TESTIMONIALS_QUERY),
    client.fetch<StartHerePost[]>(START_HERE_POSTS_QUERY, { slugs: START_HERE_SLUGS }),
  ]);
  const startHerePosts = START_HERE_SLUGS.flatMap((slug) => startHere.find((p) => p.slug === slug) ?? []);
  const blogHeading = settings?.blogHeading || FALLBACK_BLOG_HEADING;
  const blogTagline = settings?.blogTagline || FALLBACK_BLOG_TAGLINE;
  const excludeId = featuredPost?._id ?? "";

  const [initialPosts, totalCount, searchIndex] = await Promise.all([
    client.fetch<PostSummary[]>(PAGINATED_POSTS_QUERY, { start: 0, end: FIRST_PAGE_SIZE, excludeId }),
    client.fetch<number>(POSTS_COUNT_QUERY, { excludeId }),
    client.fetch<SearchablePost[]>(SEARCH_INDEX_QUERY),
  ]);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: SITE_URL },
    { name: "Blog", url: `${SITE_URL}/blog` },
  ]);

  return (
    <BlogChrome>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <HoverDrawHeadline
          text={blogHeading}
          className="font-display text-5xl font-semibold tracking-[-0.01em] text-ivory sm:text-6xl"
        />
        <p className="mt-4 max-w-xl whitespace-pre-wrap leading-relaxed text-stone/80">{blogTagline}</p>
        <p className="mt-3">
          <Link href="/services#coaching-in-person-or-online" className="text-ivory underline decoration-spotlight/50 underline-offset-4 transition-colors hover:text-spotlight">
            Want help with your own videos? See how I can help
          </Link>
        </p>

        <StartHere posts={startHerePosts} />

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <BlogSearch posts={searchIndex} />
          <div className="relative inline-flex">
            <CommentStatsBadge stats={commentStats} />
            {testimonials.length > 0 && <CommentTestimonialBubble testimonials={testimonials} />}
          </div>
        </div>

        <MobileTestimonialCard testimonials={testimonials} />

        {categories.length > 0 && (
          <div className="mt-8">
            {/* Desktop/tablet: the old flat row. Mobile: the same pills
                behind a collapsed <details> disclosure instead -- a category
                list long enough to wrap several lines was pushing the first
                post card way down the page on narrow screens. */}
            <p className="hidden font-mono-stage text-[10px] uppercase tracking-[0.24em] text-stone/60 sm:block">
              Browse by topic
            </p>
            <div className="mt-3 hidden flex-wrap gap-2 sm:flex">
              {categories.map((category, i) => (
                <Link
                  key={category.slug}
                  href={`/blog/category/${category.slug}`}
                  className="relative rounded-full px-3.5 py-1.5 font-mono-stage text-[10px] uppercase tracking-[0.16em] text-stone/80 transition-colors hover:text-spotlight"
                >
                  <SketchyPillFrame variant={i} />
                  {category.title} <span className="text-stone/50">{category.count}</span>
                </Link>
              ))}
            </div>

            <details className="group rounded-lg border border-amber-faint sm:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-mono-stage text-[10px] uppercase tracking-[0.24em] text-stone/60 [&::-webkit-details-marker]:hidden">
                Browse by topic
                <span className="transition-transform group-open:rotate-180" aria-hidden="true">
                  ▾
                </span>
              </summary>
              <div className="flex flex-wrap gap-2 px-4 pb-4">
                {categories.map((category, i) => (
                  <Link
                    key={category.slug}
                    href={`/blog/category/${category.slug}`}
                    className="relative rounded-full px-3.5 py-1.5 font-mono-stage text-[10px] uppercase tracking-[0.16em] text-stone/80 transition-colors hover:text-spotlight"
                  >
                    <SketchyPillFrame variant={i} />
                    {category.title} <span className="text-stone/50">{category.count}</span>
                  </Link>
                ))}
              </div>
            </details>
          </div>
        )}

        {featuredPost && (
          <div className="mt-10">
            <FeaturedPostCard post={featuredPost} />
          </div>
        )}

        {totalCount === 0 && !featuredPost && (
          <p className="mt-16 text-stone/70">Nothing published yet — check back soon.</p>
        )}
      </div>

      {totalCount > 0 && (
        // Wider than the max-w-3xl reading column above -- that width
        // matches a single post's prose, but a 3-card grid needs more room
        // to breathe than 768px allows. Only this grid section widens; the
        // heading/search/featured-post block above keeps the narrower,
        // single-column reading width.
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <BlogPostList initialPosts={initialPosts} totalCount={totalCount} excludeId={excludeId} />
        </div>
      )}
    </BlogChrome>
  );
}
