import { client } from "@/sanity/lib/client";
import { LATEST_POST_QUERY } from "@/sanity/lib/queries";
import { HomePage, type LatestPost } from "@/components/asher/HomePage";

export const revalidate = 3600; // Publish in Studio refreshes the homepage immediately (api/revalidate); this is only the safety net

export default async function Page() {
  // The newest-post line is a nice-to-have: if Sanity can't be reached, the
  // homepage still renders without it.
  const latestPost = await client.fetch<LatestPost | null>(LATEST_POST_QUERY).catch(() => null);
  return <HomePage latestPost={latestPost} />;
}
