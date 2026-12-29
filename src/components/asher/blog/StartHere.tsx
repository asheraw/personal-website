import Link from "next/link";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";

export type StartHerePost = { title: string; slug: string; mainImage?: { asset?: { _ref: string } } };

// Small fixed row near the top of /blog, for visitors who don't know where to begin.
// Side-by-side on tablet and up; compact image-left rows on phones so posts stay close to the top.
export function StartHere({ posts }: { posts: StartHerePost[] }) {
  if (!posts.length) return null;
  return (
    <section aria-labelledby="start-here" className="mt-10">
      <h2 id="start-here" className="font-display text-2xl font-semibold text-ivory">New here? Start with these</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="group flex h-full items-center gap-4 overflow-hidden rounded-lg border border-amber-faint transition-colors hover:border-spotlight/50 sm:block">
              {post.mainImage?.asset && (
                <Image
                  src={urlFor(post.mainImage).width(480).height(300).fit("crop").crop("focalpoint").format("jpg").quality(75).url()}
                  alt=""
                  width={480}
                  height={300}
                  className="aspect-[16/10] w-28 shrink-0 object-cover sm:w-full"
                />
              )}
              <span className="block py-2 pr-3 text-base font-medium leading-snug text-ivory transition-colors group-hover:text-spotlight sm:p-4">{post.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
