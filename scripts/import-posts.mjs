// Loads a blog post from Asher's markdown article into Sanity as a DRAFT.
// Nothing is published: Asher reviews it in Studio (adds the featured image,
// checks the preview), then hits Publish.
//
// Usage:
//   node scripts/import-posts.mjs --file "<article.md>" --excerpt "<=160 chars" \
//        --category "Marketing" [--tags "content,marketing"] [--slug my-slug] \
//        [--newsletter "Newsletter Content to Clients"] [--dry-run] [--force]
//
// Requires SANITY_API_WRITE_TOKEN in .env.local (same token as import-pages.mjs).
// Safe to re-run: skips if a post with the same slug exists (draft or
// published). --force replaces only an existing DRAFT, never a published post.
//
// Markdown it understands (the shape of Asher's articles):
//   # Title (becomes the post title, not part of the body)
//   ## / ### / #### headings; a line that is ALL bold and starts "1." etc. becomes a Minor Heading (h4)
//   **bold**, *italic*, [link](url) and [link](<url with (brackets)>)
//   - bullets, 1. numbered lists, --- divider
//   > quote lines; a blank ">" line splits the quote from its credit line (Asher's blog rule:
//     quote, then a linked credit underneath), each shown as a Quote block
//   ``` fenced blocks -> Code block in "Prompt" language (copy button on)
//   [insert contact options] -> the "Contact" reusable snippet
//   [insert newsletter form]  -> the reusable snippet named by --newsletter
//   HTML entities like &#32; and &#91; are decoded.

import { createClient } from "@sanity/client";
import { config as loadEnv } from "dotenv";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import crypto from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
loadEnv({ path: path.join(repoRoot, ".env.local") });
loadEnv({ path: path.join(repoRoot, ".env") });

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(`--${k}`); return i < 0 ? undefined : argv[i + 1]; };
const DRY_RUN = argv.includes("--dry-run");
const FORCE = argv.includes("--force");
const file = opt("file");
if (!file) { console.error('Usage: node scripts/import-posts.mjs --file "<article.md>" --excerpt "..." --category "Marketing" [--tags a,b] [--newsletter "Newsletter Content to Clients"] [--dry-run]'); process.exit(1); }

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!projectId || !dataset || !token) { console.error("Missing Sanity settings or SANITY_API_WRITE_TOKEN in .env.local"); process.exit(1); }
// Reads happen even on --dry-run (to look up the snippets, category and author); only writes are skipped.
const client = createClient({ projectId, dataset, apiVersion: "2026-07-22", token, useCdn: false, perspective: "raw" });

const key = () => crypto.randomBytes(6).toString("hex");
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\\([\[\]])/g, "$1").replace(/&amp;/g, "&");
const slugify = (s) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 96);

// Inline: links first (so their text can't be split by bold/italic), then **bold** / *italic*.
function parseInline(raw, markDefs) {
  const text = decode(raw);
  const spans = [];
  const emphasis = (chunk, extra = []) => {
    for (const part of chunk.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter((p) => p !== "")) {
      if (/^\*\*[^*]+\*\*$/.test(part)) spans.push({ _type: "span", _key: key(), text: part.slice(2, -2), marks: ["strong", ...extra] });
      else if (/^\*[^*]+\*$/.test(part)) spans.push({ _type: "span", _key: key(), text: part.slice(1, -1), marks: ["em", ...extra] });
      else spans.push({ _type: "span", _key: key(), text: part, marks: [...extra] });
    }
  };
  const linkRe = /\[([^\]]+)\]\((<[^>]+>|[^)\s]+)\)/g;
  let last = 0, m;
  while ((m = linkRe.exec(text))) {
    emphasis(text.slice(last, m.index));
    const href = m[2].replace(/^<|>$/g, "");
    const k = key();
    markDefs.push({ _type: "link", _key: k, href });
    emphasis(m[1], [k]);
    last = m.index + m[0].length;
  }
  emphasis(text.slice(last));
  return spans.length ? spans : [{ _type: "span", _key: key(), text: "", marks: [] }];
}

function block(style, raw, extra = {}) {
  const markDefs = [];
  const children = parseInline(raw, markDefs);
  return { _type: "block", _key: key(), style, markDefs, children, ...extra };
}

function markdownToBlocks(markdown, snippets) {
  const blocks = [];
  let para = [], quote = [], code = null;
  const flushPara = () => { if (para.length) { const t = para.join(" ").trim(); if (t) blocks.push(block("normal", t)); } para = []; };
  const flushQuote = () => { if (quote.length) { const t = quote.join(" ").trim(); if (t) blocks.push(block("blockquote", t)); } quote = []; };
  const lines = markdown.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i], t = rawLine.trim();
    if (code) {
      if (t.startsWith("```")) { blocks.push({ _type: "codeBlock", _key: key(), language: "prompt", wrapLines: true, copyButton: "auto", code: code.join("\n").trim() }); code = null; }
      else code.push(rawLine);
      continue;
    }
    if (t.startsWith("```")) { flushPara(); flushQuote(); code = []; continue; }
    const q = t.match(/^>\s?(.*)$/);
    if (q) { flushPara(); if (q[1].trim() === "") flushQuote(); else quote.push(q[1]); continue; }
    flushQuote();
    if (t === "") { flushPara(); continue; }
    const h = t.match(/^(#{1,6})\s+(.*)$/);
    if (h) { flushPara(); if (h[1].length === 1) continue; blocks.push(block(`h${Math.min(h[1].length, 4)}`, h[2])); continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { flushPara(); blocks.push({ _type: "divider", _key: key(), style: "divider" }); continue; }
    const placeholder = decode(t).match(/^\[insert (contact options|newsletter form)\]$/i);
    if (placeholder) {
      flushPara();
      const snip = placeholder[1].toLowerCase().startsWith("contact") ? snippets.contact : snippets.newsletter;
      if (snip) blocks.push({ _type: "snippetRef", _key: key(), snippet: { _type: "reference", _ref: snip } });
      else blocks.push(block("normal", t)); // keep the placeholder visible if the snippet wasn't found
      continue;
    }
    if (/^\*\*\d+[.)]\s[^*]+\*\*$/.test(t)) { flushPara(); blocks.push(block("h4", t.slice(2, -2))); continue; }
    const b = t.match(/^[-*]\s+(.*)$/);
    if (b) { flushPara(); blocks.push(block("normal", b[1], { listItem: "bullet", level: 1 })); continue; }
    const n = t.match(/^\d+[.)]\s+(.*)$/);
    if (n) { flushPara(); blocks.push(block("normal", n[1], { listItem: "number", level: 1 })); continue; }
    para.push(t);
  }
  flushPara(); flushQuote();
  if (code) throw new Error("A ``` block was opened but never closed");
  return blocks;
}

async function main() {
  const raw = readFileSync(file, "utf8").replace(/^﻿/, "");
  const title = decode((raw.match(/^#\s+(.+)$/m) || [])[1] || "").trim();
  if (!title) throw new Error("No '# Title' line at the top of the article");
  const slug = opt("slug") || slugify(title);
  const excerpt = opt("excerpt") || "";
  if (excerpt.length > 160) console.warn(`  ⚠ excerpt is ${excerpt.length} characters -- Google cuts it off past ~160.`);

  const contact = await client.fetch(`*[_type=="snippet" && title=="Contact" && !(_id in path("drafts.**"))][0]._id`);
  const newsletterTitle = opt("newsletter") || "Newsletter Content to Clients";
  const newsletter = await client.fetch(`*[_type=="snippet" && title==$t && !(_id in path("drafts.**"))][0]._id`, { t: newsletterTitle });
  const category = opt("category") ? await client.fetch(`*[_type=="category" && title==$t][0]._id`, { t: opt("category") }) : null;
  if (opt("category") && !category) throw new Error(`No category called "${opt("category")}"`);
  const author = await client.fetch(`*[_type=="author" && name=="Asher Aw" && !(_id in path("drafts.**"))][0]._id`);

  const body = markdownToBlocks(raw, { contact, newsletter });
  const existing = await client.fetch(`*[_type=="post" && slug.current==$slug]._id`, { slug });
  const published = existing.filter((id) => !id.startsWith("drafts."));
  if (published.length) { console.log(`- ${title}: SKIPPED. A published post at /blog/${slug} already exists.`); return; }
  if (existing.length && !FORCE) { console.log(`- ${title}: SKIPPED. A draft at /blog/${slug} already exists (${existing.join(", ")}). Use --force to replace that draft.`); return; }
  const id = existing[0] || `drafts.${crypto.randomUUID()}`;

  const doc = {
    _id: id, _type: "post", title, slug: { _type: "slug", current: slug },
    ...(excerpt ? { excerpt } : {}),
    ...(category ? { categories: [{ _type: "reference", _ref: category, _key: key() }] } : {}),
    ...(opt("tags") ? { tags: opt("tags").split(",").map((s) => s.trim()).filter(Boolean) } : {}),
    ...(author ? { author: { _type: "reference", _ref: author } } : {}),
    body,
  };
  if (!DRY_RUN) await client.createOrReplace(doc);

  const count = (f) => body.filter(f).length;
  console.log(`- ${title}`);
  console.log(`  ${DRY_RUN ? "would create" : "created"} draft -> /blog/${slug}  (${id})`);
  console.log(`  ${body.length} blocks: ${count((b) => /^h[234]$/.test(b.style))} headings, ${count((b) => b.style === "blockquote")} quote lines, ${count((b) => b._type === "codeBlock")} prompt boxes, ${count((b) => b._type === "snippetRef")} snippets, ${count((b) => b.listItem)} list items, ${body.reduce((s, b) => s + (b.markDefs || []).length, 0)} links`);
  console.log(`  category: ${opt("category") || "none"} | newsletter snippet: ${newsletter ? newsletterTitle : "NOT FOUND (placeholder kept)"} | contact snippet: ${contact ? "Contact" : "NOT FOUND"} | featured image: add in Studio`);
}

main().catch((err) => { console.error(err.message || err); process.exit(1); });
