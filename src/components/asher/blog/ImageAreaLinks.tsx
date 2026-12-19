import type { ResolvedArea } from "@/lib/imageAreas";

// Invisible link rectangles laid over an image (put it inside a `relative` wrapper). They light up on
// hover/focus so people can tell the picture is clickable.
export function ImageAreaLinks({ areas }: { areas: ResolvedArea[] }) {
  return (
    <>
      {areas.map((a) => {
        const external = /^https?:\/\//.test(a.href) && !a.href.includes("asheraw.com");
        return (
          <a
            key={a.key}
            href={a.href}
            aria-label={a.label}
            title={a.label}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
            className="absolute rounded-sm outline-none ring-spotlight transition hover:bg-spotlight/10 hover:ring-2 focus-visible:ring-2"
            style={{ left: `${a.x}%`, top: `${a.y}%`, width: `${a.w}%`, height: `${a.h}%` }}
          />
        );
      })}
    </>
  );
}
