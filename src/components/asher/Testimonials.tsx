// Bottom of a page: a "See the original ..." toggle holding the unedited
// screenshots, plus a link to every LinkedIn recommendation. Content comes from
// the page's "Original screenshots" fields in Studio, so it can be added to or
// reordered there. The quotes themselves are Quote Grid blocks in the page body.

import { ExternalIcon } from "@/components/asher/ExternalIcon";
const LINKEDIN_URL = "https://www.linkedin.com/in/itsAsherAw/details/recommendations/";

export function Testimonials({ note, sheets }: { note?: string; sheets: { _key: string; alt?: string; url?: string }[] }) {
  return (
    <section aria-label="Original feedback" className="relative mx-auto mt-16 max-w-6xl text-center">
      <details>
        <summary className="cursor-pointer text-sm text-ivory/70 underline underline-offset-4 hover:text-ivory">
          See the original feedback screenshots
        </summary>
        {note && <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-sm text-ivory/60">{note}</p>}
        <div className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {sheets.map((s, k) =>
            s.url ? (
              <a key={s._key} href={s.url} target="_blank" rel="noopener" className="mb-4 block break-inside-avoid">
                <img src={`${s.url}?w=900&auto=format`} alt={s.alt || `Original feedback screenshot ${k + 1}`} loading="lazy" className="w-full rounded border border-amber-faint bg-white" />
              </a>
            ) : null,
          )}
        </div>
      </details>
      <p className="mt-4 text-sm">
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-ivory/70 underline underline-offset-4 hover:text-ivory">
          Read every recommendation on LinkedIn
          <ExternalIcon />
        </a>
      </p>
    </section>
  );
}
