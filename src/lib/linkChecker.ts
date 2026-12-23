import {writeClient} from '@/sanity/lib/write-client'

type MarkDef = {_type?: string; _key?: string; href?: string}
type Block = {_type?: string; markDefs?: MarkDef[]}

type Source = {type: 'post' | 'snippet'; title: string; slug?: string; id: string}
type LinkEntry = {url: string; isAffiliate: boolean; sources: Source[]}

const CHECK_TIMEOUT_MS = 8000
const CONCURRENCY = 6
const LINK_CAP_MS = 12_000 // per link, in the time-boxed nightly batches only

// Matches the hardcoded convention already used in rss.ts/sitemap.ts -- no
// env var for this anywhere in the codebase, so not introducing one here.
const SITE_URL = 'https://asheraw.com'

// Routes that always exist and never need checking against Sanity data.
const STATIC_INTERNAL_PATHS = new Set(['/', '/blog', '/link', '/connect', '/privacy'])

// Deterministic, dependency-free short hash -- same URL always maps to the
// same document id, so re-running the checker upserts instead of piling up
// duplicate documents for a link that hasn't changed.
function hashUrl(url: string): string {
  let hash = 2166136261
  for (let i = 0; i < url.length; i++) {
    hash ^= url.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

function extractLinksFromBlocks(blocks: unknown, source: Source, into: Map<string, LinkEntry>) {
  if (!Array.isArray(blocks)) return
  for (const block of blocks as Block[]) {
    if (block?._type !== 'block') continue
    for (const mark of block.markDefs ?? []) {
      const isAffiliate = mark._type === 'affiliateLink'
      const isPlainLink = mark._type === 'link'
      if (!isAffiliate && !isPlainLink) continue
      const url = mark.href?.trim()
      if (!url || !/^https?:\/\//.test(url)) continue
      const existing = into.get(url)
      if (existing) {
        existing.isAffiliate = existing.isAffiliate || isAffiliate
        if (!existing.sources.some((s) => s.id === source.id)) {
          existing.sources.push(source)
        }
      } else {
        into.set(url, {url, isAffiliate, sources: [source]})
      }
    }
  }
}

/** Every distinct http(s) URL used in any post or snippet's own rich text, with where it's used. */
export async function collectLinks(): Promise<LinkEntry[]> {
  const [posts, snippets] = await Promise.all([
    writeClient.fetch<{_id: string; title: string; slug: string; body: unknown}[]>(
      `*[_type == "post" && !defined(trashedAt) && defined(slug.current)]{_id, title, "slug": slug.current, body}`,
    ),
    writeClient.fetch<{_id: string; title: string; content: unknown}[]>(
      `*[_type == "snippet"]{_id, title, content}`,
    ),
  ])

  const links = new Map<string, LinkEntry>()
  for (const post of posts) {
    extractLinksFromBlocks(post.body, {type: 'post', title: post.title, slug: post.slug, id: post._id}, links)
  }
  for (const snippet of snippets) {
    extractLinksFromBlocks(snippet.content, {type: 'snippet', title: snippet.title, id: snippet._id}, links)
  }
  return [...links.values()]
}

// 401/403/429 usually mean a site is refusing an automated/bot-looking
// request specifically -- not that the page itself is actually gone.
// Instagram in particular does this for essentially all non-browser
// traffic. Flagging these separately from a real 404/dead-domain failure
// is the difference between "broken" meaning something trustworthy versus
// crying wolf on links that are perfectly fine for an actual visitor.
//
// 500 joins this set on real, confirmed evidence, not a guess: webmd.com
// consistently returned 500 to this checker (from this project's own
// hosting-platform serverless IPs at the time -- originally Vercel, since
// migrated to Netlify -- even after the retry above), while the exact
// same URL came back a clean 200 from a different network every time it
// was tested directly -- a persistent IP-reputation block (common for
// CDNs/WAFs against datacenter/cloud IP ranges specifically, not tied to
// one particular host), not a real broken link. A genuinely dead page
// returning 500 would still get caught -- it just shows under "Possibly
// Blocked" instead of "Broken," same tradeoff already accepted for
// 401/403/429.
const BOT_BLOCK_STATUS_CODES = new Set([401, 403, 429, 500])

type CheckResult = {ok: boolean; statusCode?: number; error?: string; blocked: boolean}

type InternalTargets = {
  postSlugs: Set<string>
  categorySlugs: Set<string>
  authorSlugs: Set<string>
  tags: Set<string>
  redirectFroms: Set<string>
}

/**
 * What this site's own internal links can point at, fetched once per run so
 * every asheraw.com URL can be validated against real Sanity data instead
 * of a live HTTP request (see checkInternalUrl below for why).
 *
 * `redirectFroms` matters as much as the slug sets -- a link to an old post
 * slug that now 301s to the current one (via Studio -> Site Admin ->
 * Redirects, read by middleware.ts) is a working link, not a broken one.
 * Caught by testing directly: `/blog/how-i-lost-my-writing-home-for-13-years`
 * doesn't match any current post slug, but a real visitor following it
 * lands on a real page, because a redirect exists for exactly that path.
 * Trusted at one level -- a redirect's own `to` destination isn't itself
 * re-verified here -- matching the same shallow trust middleware.ts already
 * gives every redirect.
 */
async function fetchInternalTargets(): Promise<InternalTargets> {
  const data = await writeClient.fetch<{
    postSlugs: string[]
    categorySlugs: string[]
    authorSlugs: string[]
    tags: string[]
    redirectFroms: string[]
  }>(`{
    "postSlugs": *[_type == "post" && !defined(trashedAt) && defined(slug.current)].slug.current,
    "categorySlugs": *[_type == "category" && defined(slug.current)].slug.current,
    "authorSlugs": *[_type == "author" && defined(slug.current)].slug.current,
    "tags": array::unique(*[_type == "post" && !defined(trashedAt)].tags[]),
    "redirectFroms": *[_type == "redirect" && defined(from)].from
  }`)
  return {
    postSlugs: new Set(data.postSlugs),
    categorySlugs: new Set(data.categorySlugs),
    authorSlugs: new Set(data.authorSlugs),
    tags: new Set(data.tags),
    redirectFroms: new Set(data.redirectFroms),
  }
}

// Links to this site's own domain don't need a live fetch -- the target
// either exists in Sanity or it doesn't, and checking that is exactly what
// a network round trip is a slow, fragile proxy for. Confirmed as the real
// cause of asheraw.com's own pages showing "possibly blocked" while this
// project was hosted on Vercel: the same URLs returned a clean 200 from
// any other network, but Vercel's own system-level bot/DDoS mitigation
// flagged this checker's serverless function calling back into its own
// production domain as suspicious traffic (401/403) -- the same class of
// false positive already documented above for webmd.com's IP-reputation
// block on outside domains, just happening on the site's own
// infrastructure that time. Not independently re-confirmed against
// Netlify since the migration -- self-referential outbound calls from a
// serverless function are a common trigger for WAF/bot heuristics on
// several platforms, not something unique to Vercel, so this skip-and-
// verify-against-Sanity-instead approach is kept as a safe default either
// way. Returns null for anything not on this domain, or an internal path
// shape not recognized below, so the caller falls back to a real fetch
// rather than silently skipping something it doesn't understand.
function checkInternalUrl(url: string, targets: InternalTargets): CheckResult | null {
  if (!url.startsWith(SITE_URL)) return null
  let pathname: string
  try {
    pathname = new URL(url).pathname.replace(/\/+$/, '') || '/'
  } catch {
    return null
  }

  if (STATIC_INTERNAL_PATHS.has(pathname)) return {ok: true, blocked: false}

  // Checked before any specific route shape, matching middleware.ts's own
  // exact-pathname lookup -- a redirect can exist for any old path, not
  // just old post slugs.
  if (targets.redirectFroms.has(pathname)) return {ok: true, blocked: false}

  const postMatch = pathname.match(/^\/blog\/([^/]+)$/)
  if (postMatch) {
    const ok = targets.postSlugs.has(decodeURIComponent(postMatch[1]))
    return {ok, blocked: false, error: ok ? undefined : 'No post with this slug exists anymore'}
  }

  const categoryMatch = pathname.match(/^\/blog\/category\/([^/]+)$/)
  if (categoryMatch) {
    const ok = targets.categorySlugs.has(decodeURIComponent(categoryMatch[1]))
    return {ok, blocked: false, error: ok ? undefined : 'No category with this slug exists anymore'}
  }

  const authorMatch = pathname.match(/^\/blog\/author\/([^/]+)$/)
  if (authorMatch) {
    const ok = targets.authorSlugs.has(decodeURIComponent(authorMatch[1]))
    return {ok, blocked: false, error: ok ? undefined : 'No author with this slug exists anymore'}
  }

  const tagMatch = pathname.match(/^\/blog\/tag\/([^/]+)$/)
  if (tagMatch) {
    const ok = targets.tags.has(decodeURIComponent(tagMatch[1]))
    return {ok, blocked: false, error: ok ? undefined : 'No post currently has this tag'}
  }

  return null
}

// A one-off transient hiccup -- a server having a bad second, a dropped
// connection -- shouldn't get permanently reported as "broken" from a
// single unlucky request. Confirmed as a real problem, not a hypothetical
// one: a real check run recorded webmd.com as a 500, but the exact same
// URL came back a clean 200 moments later when re-checked directly. A
// non-2xx/5xx-shaped failure gets one retry, after a short pause, before
// it's actually recorded as broken.
const RETRY_DELAY_MS = 3000

async function attemptCheck(url: string, overall?: AbortSignal): Promise<CheckResult> {
  for (const method of ['HEAD', 'GET'] as const) {
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        signal: overall ? AbortSignal.any([AbortSignal.timeout(CHECK_TIMEOUT_MS), overall]) : AbortSignal.timeout(CHECK_TIMEOUT_MS),
        headers: {'User-Agent': 'Mozilla/5.0 (compatible; asheraw.com link checker)'},
      })
      // Some servers reject HEAD outright (405/501) even though the page
      // itself is fine -- fall through to a real GET rather than reporting
      // a false break.
      if (res.status === 405 || res.status === 501) continue
      return {ok: res.ok, statusCode: res.status, blocked: BOT_BLOCK_STATUS_CODES.has(res.status)}
    } catch (err) {
      if (method === 'GET') {
        return {ok: false, error: err instanceof Error ? err.message : 'Request failed', blocked: false}
      }
      // HEAD threw (some hosts refuse it outright, not just via a status
      // code) -- try GET before giving up.
    }
  }
  return {ok: false, error: 'Request failed', blocked: false}
}

// `capMs` puts one ceiling on the whole check of this link (HEAD, GET and the retry together). Without it a
// dead host can take ~35s (two 8s tries per attempt plus the pause), which is longer than Netlify lets a
// call run -- the nightly job passes a cap so every call finishes in time.
async function checkUrl(url: string, capMs?: number): Promise<CheckResult> {
  const overall = capMs ? AbortSignal.timeout(capMs) : undefined
  const first = await attemptCheck(url, overall)
  if (first.ok || overall?.aborted) return first
  await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
  return overall?.aborted ? first : attemptCheck(url, overall)
}

/**
 * Full run: re-extracts every link from current post/snippet content, checks
 * each one live, and upserts the result -- deleting any previously-checked
 * URL that no longer appears anywhere, so the registry never drifts from
 * what's actually in use. Shared by the on-demand "Check now" button
 * (/api/check-links) and the daily cron (/api/cron/check-links).
 */
export type LinkCheckResult = {checked: number; broken: number; total: number; next: number | null}

/**
 * With no argument: checks every link in one go (Studio's "Check now").
 * With `{offset}`: checks links from that position on, stopping to pull new ones once `budgetMs`
 * has passed, and returns `next` (where to carry on, or null when every link has been covered).
 * Netlify cuts a serverless call off after a short time, and a full pass over 100+ links no
 * longer fits, so the nightly job calls this repeatedly (see .github/workflows/cron-check-links.yml).
 * Links are sorted so an offset means the same thing on every call.
 */
export async function runLinkCheck(batch?: {offset: number; budgetMs?: number}): Promise<LinkCheckResult> {
  const [found, internalTargets] = await Promise.all([collectLinks(), fetchInternalTargets()])
  const links = [...found].sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0))
  const now = new Date().toISOString()

  const existingDocs = await writeClient.fetch<
    {_id: string; url: string; ok?: boolean; brokenSince?: string; status?: string}[]
  >(`*[_type == "linkCheck"]{_id, url, ok, brokenSince, status}`)
  const existingByUrl = new Map(existingDocs.map((d) => [d.url, d]))
  const currentUrls = new Set(links.map((l) => l.url))

  const pending = batch ? links.slice(batch.offset) : links
  const deadline = batch ? Date.now() + (batch.budgetMs ?? 5_000) : Infinity
  let pulled = 0
  const results: {link: LinkEntry; result: CheckResult}[] = []
  await Promise.all(
    Array.from({length: Math.min(CONCURRENCY, pending.length)}, async () => {
      while (pulled < pending.length && Date.now() < deadline) {
        const link = pending[pulled++]
        results.push({link, result: checkInternalUrl(link.url, internalTargets) ?? (await checkUrl(link.url, batch ? LINK_CAP_MS : undefined))})
      }
    }),
  )
  const next = batch && batch.offset + pulled < links.length ? batch.offset + pulled : null

  const tx = writeClient.transaction()
  let broken = 0
  for (const {link, result} of results) {
    if (!result.ok) broken++
    const prev = existingByUrl.get(link.url)
    const brokenSince = result.ok ? undefined : (prev?.brokenSince ?? now)
    const id = `linkcheck-${hashUrl(link.url)}`
    tx.createOrReplace({
      _id: id,
      _type: 'linkCheck',
      url: link.url,
      isAffiliate: link.isAffiliate,
      sources: link.sources,
      ok: result.ok,
      statusCode: result.statusCode,
      error: result.error,
      blocked: result.blocked,
      lastCheckedAt: now,
      ...(brokenSince ? {brokenSince} : {}),
      // Carried forward, not recomputed -- this call replaces the whole
      // document on every run, so a dismissed link would silently reset to
      // "pending" on the very next check without this.
      ...(prev?.status ? {status: prev.status} : {}),
    })
  }

  // Clean up anything that no longer appears in any post/snippet (once, on the last batch).
  if (next === null) {
    for (const doc of existingDocs) {
      if (!currentUrls.has(doc.url)) tx.delete(doc._id)
    }
  }

  await tx.commit()
  return {checked: results.length, broken, total: links.length, next}
}
