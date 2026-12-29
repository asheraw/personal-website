import { urlFor } from "@/sanity/lib/image";
import type { GalleryImage } from "@/components/asher/blog/ImageCarousel";

// Client logos on white tiles, so every logo keeps its own colours in both themes.
export function LogoRow({ images }: { images: GalleryImage[] }) {
  const logos = images.filter((image) => image.asset);
  if (logos.length === 0) return null;
  return (
    <ul className="my-6 flex list-none flex-wrap gap-3 p-0">
      {logos.map((logo) => (
        <li key={logo._key} className="flex h-20 w-36 items-center justify-center rounded-lg border border-amber-faint bg-white px-4 py-3 sm:w-40">
          {/* next/image refuses SVGs, and most logos are SVGs. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={urlFor(logo).width(480).fit("max").url()} alt={logo.alt ?? ""} loading="lazy" className="max-h-full max-w-full object-contain" />
        </li>
      ))}
    </ul>
  );
}
