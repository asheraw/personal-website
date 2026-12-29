import { ExternalLink } from "lucide-react";

// Small mark after a text link that leaves asheraw.com. The word joiner keeps it on the same line as the last word.
export function ExternalIcon() {
  return (
    <>
      {"\u2060"}
      <ExternalLink aria-hidden className="ml-1 inline-block size-[0.85em] align-[-0.08em]" />
    </>
  );
}
