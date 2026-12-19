// "Clickable areas" drawn on an image in Studio (ImageAreasInput.tsx): rectangles, in % of the image,
// each pointing at a heading in the same post/page (by the heading's _key, so renaming it is safe)
// or at a web address. This turns the saved areas into plain links for the live page.
export type ImageArea = {
  _key: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  linkType?: "heading" | "url";
  headingKey?: string;
  url?: string;
};

export type ResolvedArea = { key: string; x: number; y: number; w: number; h: number; href: string; label: string };

export function resolveAreas(areas: ImageArea[] | undefined, headings: { key: string; id: string; text: string }[]): ResolvedArea[] {
  const out: ResolvedArea[] = [];
  for (const a of areas ?? []) {
    if ([a.x, a.y, a.w, a.h].some((n) => typeof n !== "number")) continue;
    let href: string | undefined;
    let label = "";
    if (a.linkType === "url" && a.url) {
      href = a.url;
      label = a.url;
    } else if (a.linkType !== "url") {
      const h = headings.find((x) => x.key === a.headingKey);
      if (h) {
        href = `#${h.id}`;
        label = h.text;
      }
    }
    if (href) out.push({ key: a._key, x: a.x!, y: a.y!, w: a.w!, h: a.h!, href, label });
  }
  return out;
}
