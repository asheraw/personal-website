import { urlFor } from "@/sanity/lib/image";
import type { GalleryImage } from "@/components/asher/blog/ImageCarousel";

// All photos in one row of squares, wider than the text column on desktop. Phones swipe sideways.
// Photos don't open in the lightbox.
export function PhotoRow({ images }: { images: GalleryImage[] }) {
  const photos = images.filter((image) => image.asset);
  if (photos.length === 0) return null;
  return (
    <ul className="-mx-5 my-8 flex list-none snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:relative sm:left-1/2 sm:mx-0 sm:w-[min(72rem,calc(100vw-5rem))] sm:-translate-x-1/2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
      {photos.map((photo) => (
        <li key={photo._key} className="w-36 shrink-0 snap-start sm:w-auto sm:min-w-0 sm:flex-1 sm:shrink">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={urlFor(photo).width(480).height(480).url()} alt={photo.alt ?? ""} width={480} height={480} loading="lazy" className="aspect-square h-auto w-full rounded-lg border border-amber-faint object-cover" />
          {photo.caption && <p className="mt-2 text-center text-sm leading-snug text-ivory/80">{photo.caption}</p>}
        </li>
      ))}
    </ul>
  );
}
