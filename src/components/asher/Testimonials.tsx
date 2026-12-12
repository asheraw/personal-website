// Bottom of /services: the raw feedback sheets and a link to every LinkedIn
// recommendation. The quotes themselves are Quote Grid blocks inside each
// service section in Studio ("Feedback form" and "LinkedIn" layouts).
// Raw sheets live in /public/feedback.

const SHEET_COUNT = 26;
const LINKEDIN_URL = "https://www.linkedin.com/in/itsAsherAw/details/recommendations/";

export function Testimonials() {
  return (
    <section aria-label="Original feedback" className="relative mx-auto mt-16 max-w-6xl text-center">
      <details>
        <summary className="cursor-pointer text-sm text-ivory/70 underline underline-offset-4 hover:text-ivory">
          See the original feedback sheets
        </summary>
        <p className="mx-auto mt-4 max-w-xl text-sm text-ivory/60">
          Unedited screenshots of the anonymous post-class feedback forms from my Nas Academy classes. The highlights are
          mine; co-trainers&apos; names are blacked out.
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
      <p className="mt-4 text-sm">
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-ivory/70 underline underline-offset-4 hover:text-ivory">
          Read every recommendation on LinkedIn
        </a>
      </p>
    </section>
  );
}
