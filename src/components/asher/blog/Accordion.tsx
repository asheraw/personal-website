import { PortableText } from "@portabletext/react";
import { ChevronDown } from "lucide-react";
import { restrictedRichTextComponents } from "./restrictedRichTextComponents";

// Uses the browser's own <details>, so it opens on click even if the page's
// JavaScript is slow, stale or blocked.
export function Accordion({ title, content }: { title?: string; content?: unknown[] }) {
  const hasContent = Array.isArray(content) && content.length > 0;

  return (
    <details className="group/accordion my-6 overflow-hidden rounded-lg border border-amber-faint">
      <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-display text-lg font-semibold text-ivory transition-colors hover:text-spotlight [&::-webkit-details-marker]:hidden">
        <span>{title || "Details"}</span>
        <ChevronDown size={18} className="shrink-0 transition-transform duration-300 group-open/accordion:rotate-180" />
      </summary>
      {hasContent && (
        <div className="space-y-3 border-t border-amber-faint px-5 py-4 text-stone/85">
          <PortableText value={content as never} components={restrictedRichTextComponents} />
        </div>
      )}
    </details>
  );
}
