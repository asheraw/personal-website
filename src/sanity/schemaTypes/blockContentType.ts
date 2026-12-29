import {defineType, defineArrayMember, defineField} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {ImagesIcon} from '@sanity/icons/Images'
import {CodeBlockIcon} from '@sanity/icons/CodeBlock'
import {UlistIcon} from '@sanity/icons/Ulist'
import {ThListIcon} from '@sanity/icons/ThList'
import {PlayIcon} from '@sanity/icons/Play'
import {ComponentIcon} from '@sanity/icons/Component'
import {LinkIcon} from '@sanity/icons/Link'
import {DocumentIcon} from '@sanity/icons/Document'
import {TagIcon} from '@sanity/icons/Tag'
import {DoubleQuoteIcon} from '@sanity/icons/DoubleQuote'
import {TEXT_COLORS} from '../../lib/textColors'
import {TextColorInput} from '../components/TextColorInput'
import {SavedStatusInput} from '../components/SavedStatusInput'
import {ImageGalleryStatusInput} from '../components/ImageGalleryStatusInput'
import {CollapsedImageBlock} from '../components/CollapsedImageBlock'
import {DividerBlockPreview} from '../components/DividerBlockPreview'
import {GifPickerInput} from '../components/GifPickerInput'
import {CollapsedGifBlock} from '../components/CollapsedGifBlock'
import {imageAreasField} from './imageAreasField'
import {TooltipDescriptionField} from '../components/TooltipDescriptionField'
import {BulkImagePickerInput} from '../components/BulkImagePickerInput'
import {DataGridInput} from '../components/DataGridInput'
import {DocumentSheetIcon} from '@sanity/icons/DocumentSheet'

/**
 * This is the schema type for block content used in the post document type
 * Importing this type into the studio configuration's `schema` property
 * lets you reuse it in other document types with:
 *  {
 *    name: 'someName',
 *    title: 'Some title',
 *    type: 'blockContent'
 *  }
 */

const CODE_LANGUAGES = [
  {title: 'Plain text', value: 'text'},
  {title: 'JavaScript', value: 'javascript'},
  {title: 'TypeScript', value: 'typescript'},
  {title: 'HTML', value: 'html'},
  {title: 'CSS', value: 'css'},
  {title: 'JSON', value: 'json'},
  {title: 'Bash / Shell', value: 'bash'},
  {title: 'Python', value: 'python'},
  {title: 'Markdown', value: 'markdown'},
  {title: 'Prompt (plain text, copy-ready)', value: 'prompt'},
]

// Shared by the single Accordion block, each item inside an Accordion
// Group, and Callout's Text field -- all three need the exact same
// deliberately restricted rich text (bold/italic/underline/lists/a plain
// URL link, no headings/blockquotes/custom annotations), and a factory
// function is what keeps that in sync between them rather than hand-copied
// definitions drifting apart the way Story/Play's own duplicated prose
// once did (see RUNBOOK.md). Originally accordion-only (`accordionContentField`);
// generalized to take a name/title when Callout needed the identical shape.
function restrictedRichTextField(name: string, title: string) {
  return defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [{title: 'Normal', value: 'normal'}],
        lists: [
          {title: 'Bullet', value: 'bullet'},
          {title: 'Numbered', value: 'number'},
        ],
        marks: {
          decorators: [
            {title: 'Strong', value: 'strong'},
            {title: 'Emphasis', value: 'em'},
            {title: 'Underline', value: 'underline'},
          ],
          annotations: [
            {
              title: 'URL',
              name: 'link',
              type: 'object',
              icon: LinkIcon,
              fields: [
                {title: 'URL', name: 'href', type: 'url'},
                {
                  title: 'Open in the same tab instead',
                  name: 'openInSameTab',
                  type: 'boolean',
                  initialValue: false,
                },
              ],
            },
          ],
        },
      }),
    ],
  })
}

export const blockContentType = defineType({
  title: 'Block Content',
  name: 'blockContent',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      // Styles let you define what blocks can be marked up as. The default
      // set corresponds with HTML tags, but you can set any title or value
      // you want, and decide how you want to deal with it where you want to
      // use your content.
      // No "H1" choice on purpose -- the post title itself is the page's
      // one H1 (rendered outside this field entirely, see PostPage's own
      // <h1>), so offering H1 here would just invite multiple-H1 pages.
      // Values (h2/h3/h4) are unchanged from before, only the labels are
      // friendlier -- style *values* are what's actually stored per block
      // and what src/lib/portableText.ts's extractH2Checkpoints() and the
      // reading-bar checkpoints key off, so renaming labels here is purely
      // cosmetic and doesn't touch any already-written post.
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Header', value: 'h2'},
        {title: 'Subhead', value: 'h3'},
        {title: 'Minor Heading', value: 'h4'},
        {title: 'Quote', value: 'blockquote'},
      ],
      lists: [
        {title: 'Bullet', value: 'bullet'},
        {title: 'Numbered', value: 'number'},
      ],
      // Marks let you mark up inline text in the Portable Text Editor
      marks: {
        // Decorators usually describe a single property – e.g. a typographic
        // preference or highlighting
        decorators: [
          {title: 'Strong', value: 'strong'},
          {title: 'Emphasis', value: 'em'},
          {title: 'Underline', value: 'underline'},
          {title: 'Strike', value: 'strike-through'},
          {title: 'Inline code', value: 'code'},
        ],
        // Annotations can be any object structure – e.g. a link or a footnote.
        annotations: [
          // Two separate, distinctly-iconed toolbar buttons on purpose --
          // without an explicit icon on each, Sanity falls back to the same
          // generic link icon for both, so they're easy to mistake for one
          // single button (this is why the internal-link option below was
          // hard to discover even though it already existed).
          {
            title: 'External URL',
            name: 'link',
            type: 'object',
            icon: LinkIcon,
            fields: [
              {
                title: 'URL',
                name: 'href',
                type: 'url',
              },
              {
                title: 'Open in the same tab instead',
                name: 'openInSameTab',
                type: 'boolean',
                description: 'External links open in a new tab by default. Turn this on for the rare case you want it to replace the current page instead (e.g. linking to your own site under a different domain).',
                initialValue: false,
              },
            ],
          },
          // Links to another post by reference (its stable _id), not a
          // pasted URL -- the link keeps working even if that post's slug
          // changes later, since the current slug is only resolved at
          // render time (POST_BY_SLUG_QUERY), not baked in when the link is
          // created. Uses Sanity's own built-in reference search (type to
          // filter by title) rather than a custom picker, so this stays
          // fast -- nothing extra to build or load.
          {
            title: 'Internal link (post)',
            name: 'internalLink',
            type: 'object',
            icon: DocumentIcon,
            fields: [
              defineField({
                name: 'reference',
                title: 'Post',
                type: 'reference',
                to: [{type: 'post'}],
              }),
            ],
            preview: {
              select: {title: 'reference.title'},
              prepare: ({title}) => ({title: title ? `→ ${title}` : 'Internal link'}),
            },
          },
          // A separate annotation from the plain URL one, not a checkbox on
          // it -- distinct so it's obvious at a glance while writing which
          // links are affiliate links, so the link checker can tell them
          // apart in its registry, and so the rendered post can render
          // `rel="sponsored"` and show a disclosure banner automatically
          // (bodyHasAffiliateLinks in src/lib/portableText.ts) without a
          // writer ever needing to remember to add one by hand.
          {
            title: 'Affiliate link',
            name: 'affiliateLink',
            type: 'object',
            icon: TagIcon,
            fields: [
              {
                title: 'URL',
                name: 'href',
                type: 'url',
              },
            ],
          },
          // Named colors only -- deliberately not a hex/RGB picker. Each
          // name maps (see textColors.ts + globals.css) to one shade tuned
          // for dark mode and a separately-chosen shade for light mode, so
          // there's no hex value here for a writer to accidentally pick
          // that reads fine in one theme and vanishes in the other.
          {
            title: 'Text color',
            name: 'textColor',
            type: 'object',
            fields: [
              defineField({
                name: 'color',
                title: 'Color',
                type: 'string',
                options: {list: [...TEXT_COLORS]},
                components: {input: TextColorInput},
                validation: (rule) => rule.required(),
              }),
            ],
            preview: {
              select: {color: 'color'},
              prepare: ({color}) => ({title: `Color: ${color ?? 'none'}`}),
            },
          },
        ],
      },
    }),
    // You can add additional types here. Note that you can't use
    // primitive types such as 'string' and 'number' in the same array
    // as a block type.
    // One block for both a single photo and a multi-photo carousel/
    // slideshow -- adding one or more "More photos" turns an ordinary
    // Image into a gallery automatically, so there's only one button in
    // the toolbar instead of two. A block with no additionalImages
    // renders exactly like a plain image always has (see
    // portableTextComponents.tsx); Display style only appears once a
    // second photo is added. Rendered by ImageCarousel.tsx when it is one.
    defineArrayMember({
      type: 'image',
      icon: ImageIcon,
      options: {hotspot: true},
      components: {input: ImageGalleryStatusInput, block: CollapsedImageBlock},
      // Groups the gallery-only fields (More photos, Display style) into
      // their own visually distinct box instead of blending into the same
      // flat list as Alt text/Caption/Display size -- those describe THIS
      // image regardless of mode, gallery fields only matter once you've
      // actually started building one. "More photos" itself has to stay
      // outside the `hidden` gate everything else in the group respects
      // (see displayStyle below) since it's the field that STARTS gallery
      // mode -- can't hide the on-ramp.
      fieldsets: [
        {
          name: 'gallery',
          title: 'Gallery',
          description: 'Add more photos here to turn this into a gallery.',
          options: {collapsible: false},
        },
        {
          name: 'areas',
          title: 'Clickable areas',
          description: 'Make parts of this picture into links (jump to a section, or open a web address).',
          options: {collapsible: true, collapsed: true},
        },
      ],
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Describe the image for screen readers and search engines.',
        }),
        defineField({
          name: 'caption',
          type: 'string',
          title: 'Caption (optional)',
          description: 'Shown beneath the image.',
        }),
        defineField({
          name: 'additionalImages',
          title: 'More photos',
          type: 'array',
          fieldset: 'gallery',
          components: {input: BulkImagePickerInput},
          // Sanity's own default array-of-images rendering is one full-width
          // row per photo (drag handle, thumbnail, filename, a "..." menu) --
          // fine for two or three, genuinely chunky for the ten-plus photo
          // batches BulkImagePickerInput's own "Add multiple" button is built
          // for. `layout: 'grid'` is Sanity Studio's own built-in alternative
          // for exactly this: small square tiles instead of full rows.
          options: {layout: 'grid'},
          of: [
            defineArrayMember({
              type: 'image',
              options: {hotspot: true},
              fields: [
                defineField({
                  name: 'alt',
                  type: 'string',
                  title: 'Alternative text',
                  description: 'Describe the image for screen readers and search engines.',
                }),
                defineField({
                  name: 'caption',
                  type: 'string',
                  title: 'Caption (optional)',
                  description: 'Shown beneath the image while it\'s the one showing.',
                }),
              ],
            }),
          ],
          description:
            'Add one or more extra photos here and the image above becomes the first photo in a gallery, alongside these.',
        }),
        defineField({
          name: 'displayStyle',
          title: 'Display style',
          type: 'string',
          fieldset: 'gallery',
          hidden: ({parent}) => !((parent as {additionalImages?: unknown[]})?.additionalImages?.length),
          options: {
            list: [
              {title: 'Carousel (reader clicks through)', value: 'carousel'},
              {title: 'Slideshow (auto-advances on its own)', value: 'slideshow'},
              {title: 'Scrolling strip (variable width, auto-scrolls)', value: 'scroll-strip'},
              {title: 'Masonry grid (many photos at once, Pinterest-style)', value: 'masonry'},
              {title: 'Logo row (client logos on white tiles)', value: 'logos'},
              {title: 'Photo row (all in one row, no click to enlarge)', value: 'row'},
            ],
          },
          // Scrolling strip, not Slideshow -- Asher's own call: he doesn't
          // want a display style that needs the reader to click through
          // manually, and prefers photos just showing automatically.
          initialValue: 'scroll-strip',
        }),
        defineField({
          name: 'displaySize',
          title: 'Display size',
          type: 'string',
          components: {field: TooltipDescriptionField},
          description:
            'How wide this shows in the post. "Original" fills the post column, same as always -- pick Small or Medium for a photo that doesn\'t need to dominate the page, or "Wide" to break out past the column on desktop (useful for a gallery with a lot of photos in it -- more fit per row instead of one long scroll). Readers can still tap/click through to the full-size original either way. "Wide" looks the same as "Original" on a phone -- there isn\'t extra screen width to break out into there.',
          options: {
            list: [
              {title: 'Small', value: 'small'},
              {title: 'Medium', value: 'medium'},
              {title: 'Original (fills the column)', value: 'original'},
              {title: 'Wide (breaks out of the column on desktop)', value: 'wide'},
            ],
          },
          initialValue: 'original',
        }),
        defineField({
          name: 'float',
          title: 'Wrap text around it',
          type: 'string',
          // Only makes sense for a single small/medium photo, not a gallery
          // (floating several photos at once is a much stranger reading
          // pattern) and not Wide/Original (already fills or exceeds the
          // column, nothing left to wrap text around). Hidden rather than
          // disabled -- if displaySize changes later and this becomes
          // hidden again with a stale value still stored, the frontend
          // (SizedImage.tsx) independently re-checks size before ever
          // applying a float, so a stale value can't cause a visual bug.
          hidden: ({parent}) => {
            const p = parent as {additionalImages?: unknown[]; displaySize?: string}
            if (p?.additionalImages?.length) return true
            return p?.displaySize === 'wide' || p?.displaySize === 'original'
          },
          options: {
            list: [
              {title: 'No (default)', value: 'none'},
              {title: 'Float left (text wraps on the right)', value: 'left'},
              {title: 'Float right (text wraps on the left)', value: 'right'},
            ],
            layout: 'radio',
          },
          initialValue: 'none',
          description: 'Stacks full-width on mobile either way, same as Small/Medium already do -- floating only kicks in on wider screens where there\'s room for text to actually wrap.',
        }),
        imageAreasField({
          fieldset: 'areas',
          // Single pictures only; a gallery has no one picture to draw on.
          hidden: ({parent}) => Boolean((parent as {additionalImages?: unknown[]} | undefined)?.additionalImages?.length),
        }),
        defineField({
          name: 'invertInDark',
          title: 'Black line art (cream backing in dark mode)',
          type: 'boolean',
          initialValue: false,
          description:
            'Turn this on for black drawings or logos with a transparent background -- they vanish on the dark theme. Readers on the dark theme see them on a cream backing, like a printed plate; the light theme is unchanged. Leave it off for photos and anything that already has a solid background.',
        }),
      ],
      preview: {
        select: {alt: 'alt', asset: 'asset', additionalImages: 'additionalImages', displayStyle: 'displayStyle'},
        prepare: ({alt, asset, additionalImages, displayStyle}) => {
          const items = (additionalImages as {asset?: unknown}[] | undefined) ?? [];
          const extra = items.length;
          // Same gap as the live blog page had (see portableTextComponents.tsx):
          // the bulk picker lets someone build a whole gallery through
          // "More photos" alone, leaving the primary `asset` slot empty. The
          // live page already falls back to additionalImages in that case;
          // this thumbnail didn't, so a real, fully-populated gallery block
          // showed as a blank/broken preview in the post's block list.
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Studio resolves an image-asset preview from this shape at runtime, but PreviewValue['media'] is only typed for React nodes.
          const media = {_type: 'image', asset: asset ?? items[0]?.asset} as any;
          if (!extra) return {title: alt || 'Image', media};
          const label =
            displayStyle === 'slideshow'
              ? 'Slideshow'
              : displayStyle === 'scroll-strip'
                ? 'Scrolling strip'
                : displayStyle === 'masonry'
                  ? 'Masonry grid'
                  : displayStyle === 'logos'
                    ? 'Logo row'
                    : displayStyle === 'row'
                      ? 'Photo row'
                      : 'Carousel';
          return {title: `Image ${label} (${extra + 1} photos)`, media};
        },
      },
    }),
    // Hotlinks straight to Giphy's own URL instead of downloading and
    // re-uploading into Sanity -- Asher's own ask (2026-08-29), after
    // noticing the old "Insert GIF" option on image fields was copying
    // every picked GIF into his own asset storage. Sits right next to
    // Image in the toolbar since that's conceptually the closest existing
    // block, but is a plain object (not Sanity's `image` type) precisely
    // so it never needs a real asset -- same reasoning as the youtube/
    // instagramEmbed blocks above, just for Giphy specifically. Trade-off
    // Asher explicitly accepted: if Giphy ever takes a GIF down, it stops
    // showing here too, since nothing's actually stored on this end.
    defineArrayMember({
      type: 'object',
      name: 'externalGif',
      title: 'GIF (Giphy)',
      icon: ImagesIcon,
      fields: [
        defineField({name: 'url', title: 'GIF URL', type: 'url', hidden: true}),
        defineField({name: 'thumbUrl', title: 'Thumbnail URL', type: 'url', hidden: true}),
        // Giphy's own metadata, not editable -- GifPickerInput sets this
        // automatically when a GIF is picked and never exposes a field for
        // it, so there's no way to override it by hand right now.
        defineField({name: 'title', title: 'Description (alt text)', type: 'string', hidden: true}),
        // Same 4 options as Image's own Display size (SizedImage.tsx),
        // so a GIF sizes the same way a photo does instead of always
        // rendering at whatever pixel size Giphy happens to serve --
        // Asher's ask (2026-08-29), after noticing GIFs from different
        // searches came out wildly different sizes with no way to control
        // it. hidden: true since GifPickerInput renders its own control
        // for this, same as url/thumbUrl/title above.
        defineField({name: 'displaySize', title: 'Display size', type: 'string', hidden: true, initialValue: 'original'}),
        // Same float option Image's block already has (blockContentType.ts's
        // image array member) -- Asher's ask (2026-08-31): a GIF should be
        // able to wrap text the same way a small photo can. `hidden: true`
        // like every other field here since GifPickerInput.tsx renders its
        // own control (it already decides for itself when to show it,
        // based on displaySize, rather than relying on Sanity's schema-level
        // hidden callback the way Image's field does -- this form is fully
        // custom-rendered regardless).
        defineField({name: 'float', title: 'Wrap text around it', type: 'string', hidden: true, initialValue: 'none'}),
        // Visible caption under the GIF -- added as the alternative to
        // editable alt text (Asher's ask, 2026-08-29): since `title`
        // above stays Giphy-controlled, this is the field he can actually
        // write in, same role as Image's own `caption`.
        defineField({name: 'caption', title: 'Caption (optional)', type: 'string', hidden: true}),
      ],
      components: {input: GifPickerInput, block: CollapsedGifBlock},
      preview: {
        select: {title: 'title'},
        prepare: ({title}) => ({title: title ? `GIF: ${title}` : 'GIF'}),
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'divider',
      title: 'Divider',
      icon: UlistIcon,
      fields: [defineField({name: 'style', type: 'string', hidden: true, initialValue: 'divider'})],
      preview: {prepare: () => ({title: '— Divider —'})},
      components: {block: DividerBlockPreview},
    }),
    // A clickable list of this post's (or page's) own section headings. Add it
    // anywhere in the body (usually near the top of a long piece); it builds
    // itself from the Heading 2s, so there is nothing to keep in sync.
    defineArrayMember({
      type: 'object',
      name: 'tableOfContents',
      title: 'Table of contents',
      icon: ThListIcon,
      fields: [
        defineField({
          name: 'title',
          title: 'Title (optional)',
          type: 'string',
          description: 'Blank shows "On this page".',
          hidden: ({parent}) => Boolean((parent as {hideTitle?: boolean} | undefined)?.hideTitle),
        }),
        defineField({
          name: 'hideTitle',
          title: 'No title (just the list)',
          type: 'boolean',
          initialValue: false,
        }),
      ],
      preview: {
        select: {title: 'title'},
        prepare: ({title}) => ({title: `Table of contents${title ? `: ${title}` : ''}`, subtitle: 'Lists this piece\'s Heading 2s as links'}),
      },
    }),
    // A named-quote alternative to a plain bulleted list -- built for
    // laying out several people's names/photos/comments together (e.g. a
    // roundup of reactions to a post), not a spreadsheet-style rows/columns
    // table. "Layout" picks between three genuinely different visual
    // treatments (see QuoteGrid.tsx) rather than one fixed look, so the
    // same set of quotes can be tried a few ways before deciding what fits
    // a given post best.
    defineArrayMember({
      type: 'object',
      name: 'quoteGrid',
      title: 'Quote Grid',
      icon: DoubleQuoteIcon,
      fields: [
        defineField({
          name: 'layout',
          title: 'Layout',
          type: 'string',
          options: {
            list: [
              {title: 'Cards (grid of bordered cards)', value: 'cards'},
              {title: 'Spotlight (alternating rows, larger type)', value: 'spotlight'},
              {title: 'Minimal (clean divided list, pull-quote style)', value: 'minimal'},
              {title: 'Feedback form (anonymous paper cards, highlighter)', value: 'feedback'},
              {title: 'LinkedIn (recommendation cards)', value: 'linkedin'},
            ],
          },
          initialValue: 'cards',
        }),
        defineField({
          name: 'textWeight',
          title: 'Text weight',
          type: 'string',
          description:
            'How bold the quote text itself is. Regular reads more comfortably when several Quote Grids appear one after another on the same post; Bold gives a single grid more visual punch.',
          options: {
            list: [
              {title: 'Regular', value: 'regular'},
              {title: 'Bold', value: 'bold'},
            ],
            layout: 'radio',
          },
          initialValue: 'regular',
        }),
        defineField({
          name: 'textSize',
          title: 'Text size',
          type: 'string',
          description:
            'How large the quote text itself is, independent of weight above. Small suits a longer or denser set of quotes; Regular is the original size.',
          options: {
            list: [
              {title: 'Regular', value: 'regular'},
              {title: 'Small', value: 'small'},
            ],
            layout: 'radio',
          },
          initialValue: 'regular',
        }),
        defineField({
          name: 'entries',
          title: 'Quotes',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'quoteEntry',
              fields: [
                defineField({
                  name: 'photo',
                  title: 'Photo (optional)',
                  type: 'image',
                  options: {hotspot: true},
                  description: 'Leave blank to show a plain initial circle instead.',
                  fields: [
                    defineField({name: 'alt', type: 'string', title: 'Alternative text'}),
                  ],
                }),
                defineField({
                  name: 'name',
                  title: 'Name',
                  type: 'string',
                  description: 'Leave blank only for an anonymous quote in the Feedback form layout.',
                  // Required everywhere except the Feedback form layout. The layout lives on the
                  // Quote Grid block two levels up, so find that block by its key in the document.
                  validation: (rule) =>
                    rule.custom((name, context) => {
                      if (name) return true
                      const blockKey = (context.path?.[1] as {_key?: string} | undefined)?._key
                      const block = Object.values(context.document ?? {})
                        .flatMap((v) => (Array.isArray(v) ? v : []))
                        .find((b) => (b as {_key?: string})?._key === blockKey) as {layout?: string} | undefined
                      return !block || block.layout === 'feedback' ? true : 'Add a name (only the Feedback form layout can be anonymous).'
                    }),
                }),
                defineField({
                  name: 'role',
                  title: 'Role / context (optional)',
                  type: 'string',
                  description:
                    'Shown under the name, e.g. "Workshop attendee" or "Friend since college". LinkedIn layout: their LinkedIn headline. Feedback form layout: replaces the small "Anonymous · post-class feedback form" label.',
                }),
                defineField({
                  name: 'quote',
                  title: 'Quote',
                  type: 'text',
                  rows: 3,
                  description: 'LinkedIn layout: leave a blank line between paragraphs.',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'highlight',
                  title: 'Highlight (optional)',
                  type: 'text',
                  rows: 2,
                  description:
                    'Words to colour so they stand out, copied exactly from the quote, one phrase per line. Used by the Feedback form and LinkedIn layouts.',
                }),
              ],
              preview: {
                select: {name: 'name', quote: 'quote', media: 'photo'},
                prepare: ({name, quote, media}) => ({title: name || 'Anonymous', subtitle: quote, media}),
              },
            }),
          ],
          validation: (rule) => rule.min(1).error('Add at least one quote.'),
        }),
      ],
      preview: {
        select: {entries: 'entries', layout: 'layout'},
        prepare: ({entries, layout}) => {
          const count = (entries as unknown[] | undefined)?.length ?? 0
          const layoutLabel =
            {spotlight: 'Spotlight', minimal: 'Minimal', feedback: 'Feedback form', linkedin: 'LinkedIn'}[layout as string] ?? 'Cards'
          // `as any` (not flagged by this project's no-explicit-any rule --
          // that only catches explicit `: any` annotations, not casts): the
          // real type is PreviewValue['media'], which only allows React
          // nodes, but Studio actually resolves an image-asset preview from
          // this plain-object shape at runtime. Same pattern as the Image
          // block's own preview above.
          const media = (entries as any[] | undefined)?.[0]?.photo
          return {title: `Quote Grid — ${layoutLabel} (${count} ${count === 1 ? 'quote' : 'quotes'})`, media}
        },
      },
    }),
    // A generic spreadsheet-style grid -- every cell is freeform: its own type (text/rich text/checkbox/select/image), no
    // predeclared columns. Rows are the array Sanity orders natively;
    // columns are NOT a stored entity, just however many cells the longest
    // row has -- moving/adding/removing a "column" touches the same index
    // across every row in one patch. `components: {input: DataGridInput}`
    // fully replaces Studio's default array-of-objects editor with a real
    // spreadsheet-feeling one (click a cell, type; drag rows/columns/
    // individual cells to reorder or swap) -- see DataGridInput.tsx.
    defineArrayMember({
      type: 'object',
      name: 'dataGrid',
      title: 'Data Grid',
      icon: DocumentSheetIcon,
      components: {input: DataGridInput},
      fields: [
        defineField({
          name: 'headerMode',
          title: 'Header',
          type: 'string',
          options: {
            list: [
              {title: 'First row', value: 'row'},
              {title: 'First column', value: 'column'},
              {title: 'None', value: 'none'},
            ],
          },
          initialValue: 'row',
        }),
        // A wider grid (7+ columns) needs more room than the article's
        // normal reading-width column -- when on, the frontend breaks the
        // grid out to a wider centered width instead of squeezing into
        // the same ~65ch column as prose text.
        defineField({
          name: 'wide',
          title: 'Wide layout',
          type: 'boolean',
          description: 'Breaks the grid out of the normal article width -- useful once a table has several columns.',
          initialValue: false,
        }),
        // Select-cell option lists live here, one entry per column index,
        // NOT on the individual cells -- so changing "Status"'s dropdown
        // options is one edit instead of one per row. Managed entirely by
        // DataGridInput.tsx (kept in sync as columns are added/removed/
        // reordered); hidden from Studio's default array UI since hand-
        // editing this out of step with the actual column layout would
        // desync it.
        defineField({
          name: 'columnSelectOptions',
          title: 'Column select options',
          type: 'array',
          // An array can't directly contain another array as a member
          // (a real Sanity schema restriction) -- wrapped in a one-field
          // object instead of `array of array of string`.
          of: [
            defineArrayMember({
              type: 'object',
              name: 'columnOptionList',
              fields: [defineField({name: 'options', title: 'Options', type: 'array', of: [{type: 'string'}]})],
            }),
          ],
          hidden: true,
        }),
        defineField({
          name: 'rows',
          title: 'Rows',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'dataGridRow',
              fields: [
                defineField({
                  name: 'cells',
                  title: 'Cells',
                  type: 'array',
                  of: [
                    defineArrayMember({
                      type: 'object',
                      name: 'dataGridCell',
                      fields: [
                        defineField({
                          name: 'type',
                          title: 'Type',
                          type: 'string',
                          options: {list: ['text', 'richText', 'checkbox', 'select', 'image', 'date']},
                          initialValue: 'text',
                        }),
                        // Also holds the raw ISO date string for a 'date'
                        // cell -- one less field to add for a single
                        // <input type="date">'s worth of value.
                        defineField({name: 'text', title: 'Text', type: 'string'}),
                        restrictedRichTextField('richText', 'Rich text'),
                        defineField({name: 'checked', title: 'Checked', type: 'boolean'}),
                        defineField({name: 'selectValue', title: 'Selected value', type: 'string'}),
                        defineField({name: 'image', title: 'Image', type: 'image'}),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
      preview: {
        select: {rows: 'rows'},
        prepare: ({rows}) => {
          const rowCount = (rows as unknown[] | undefined)?.length ?? 0
          const colCount = (rows as {cells?: unknown[]}[] | undefined)?.[0]?.cells?.length ?? 0
          return {title: `Data Grid (${rowCount}×${colCount})`}
        },
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'codeBlock',
      title: 'Code block',
      icon: CodeBlockIcon,
      fields: [
        defineField({
          name: 'language',
          title: 'Language',
          type: 'string',
          options: {list: CODE_LANGUAGES},
          initialValue: 'text',
        }),
        defineField({
          name: 'wrapLines',
          title: 'Wrap long lines',
          type: 'boolean',
          initialValue: true,
          description: 'On: long lines wrap onto the next line. Off: the block scrolls sideways instead.',
        }),
        defineField({
          name: 'copyButton',
          title: 'Copy button',
          type: 'string',
          initialValue: 'auto',
          options: {
            list: [
              {title: 'Automatic (on for Prompt, off for the rest)', value: 'auto'},
              {title: 'On', value: 'on'},
              {title: 'Off', value: 'off'},
            ],
            layout: 'radio',
          },
          description: 'Adds a one-click "copy to clipboard" button above the block for readers.',
        }),
        defineField({
          name: 'code',
          title: 'Code',
          type: 'text',
          rows: 8,
        }),
      ],
      preview: {
        select: {code: 'code', language: 'language'},
        prepare: ({code, language}) => ({
          title: code ? code.split('\n')[0] : 'Code block',
          subtitle: language,
        }),
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'callout',
      title: 'Callout',
      fields: [
        defineField({
          name: 'style',
          title: 'Style',
          type: 'string',
          description: 'Picks the colour only. The word shown above the text (e.g. "Note") comes from Style’s name unless Label below overrides it.',
          options: {
            list: [
              {title: 'Note', value: 'note'},
              {title: 'Tip', value: 'tip'},
              {title: 'Warning', value: 'warning'},
            ],
          },
          initialValue: 'note',
        }),
        defineField({
          name: 'label',
          title: 'Label (optional)',
          type: 'string',
          description: 'Overrides the word shown above the text on the live post (normally "Note"/"Tip"/"Warning", matching Style above). Leave blank to just use Style’s own name.',
        }),
        // Was a plain `type: 'text'` string field (Asher's ask, 2026-08-29:
        // "can callouts have rich text?") -- same restricted shape as
        // Accordion's content, via restrictedRichTextField() above.
        // Existing callouts were migrated to this array shape (one 'normal'
        // block per paragraph) rather than left to break -- see RUNBOOK.md's
        // Callout section for the migration script. Every place that reads
        // this field (portableTextComponents.tsx, portableText.ts,
        // exportHtml/exportMarkdown/exportPdf.ts) handles both the old
        // string shape and the new array shape defensively, the same
        // precaution Accordion's own migration used.
        restrictedRichTextField('text', 'Text'),
      ],
      preview: {
        select: {text: 'text', style: 'style', label: 'label'},
        prepare: ({text, style, label}) => {
          const flatText = Array.isArray(text)
            ? (text as {children?: {text?: string}[]}[])
                .map((block) => (block.children ?? []).map((c) => c.text ?? '').join(''))
                .join(' ')
            : text || ''
          return {title: flatText || 'Callout', subtitle: label || style}
        },
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'accordion',
      title: 'Accordion (show/hide)',
      components: {input: SavedStatusInput},
      fields: [
        defineField({name: 'title', title: 'Heading (always visible)', type: 'string'}),
        // A deliberately smaller version of the top-level block config
        // above, not a re-use of it -- "simple rich text" means bold,
        // italic, underline, links, and lists, not headings/blockquotes/
        // code/the custom internalLink/affiliateLink/textColor annotations
        // or nested embeds. Was a plain `type: 'text'` string field before;
        // existing accordions were migrated to this array shape (one
        // 'normal' block per paragraph) rather than left to break -- see
        // RUNBOOK.md's Accordion section for the migration script.
        restrictedRichTextField('content', 'Content (hidden until clicked)'),
      ],
      preview: {
        select: {title: 'title'},
        prepare: ({title}) => ({title: title || 'Accordion'}),
      },
    }),
    // A separate block from the single Accordion above, not that same
    // block widened to hold many items -- every already-published post's
    // Accordion blocks stay exactly as they are, no migration needed, and
    // Asher picks per-use whether a spot needs one lone disclosure or a
    // stacked FAQ-style group. Each item shares the exact same restricted
    // rich text as the single Accordion via `restrictedRichTextField()`.
    defineArrayMember({
      type: 'object',
      name: 'accordionGroup',
      title: 'Accordion Group (multiple items)',
      icon: UlistIcon,
      fields: [
        defineField({
          name: 'items',
          title: 'Items',
          type: 'array',
          validation: (rule) => rule.min(1),
          of: [
            defineArrayMember({
              type: 'object',
              name: 'accordionGroupItem',
              components: {input: SavedStatusInput},
              fields: [
                defineField({name: 'title', title: 'Heading (always visible)', type: 'string'}),
                restrictedRichTextField('content', 'Content (hidden until clicked)'),
              ],
              preview: {
                select: {title: 'title'},
                prepare: ({title}) => ({title: title || 'Item'}),
              },
            }),
          ],
        }),
      ],
      preview: {
        select: {items: 'items'},
        prepare: ({items}) => {
          const count = (items as unknown[] | undefined)?.length ?? 0
          return {title: `Accordion Group (${count} item${count === 1 ? '' : 's'})`}
        },
      },
    }),
    // Embeds a *reference* to a Reusable Snippet document, not a copy of
    // its content -- editing the snippet updates every post that inserts
    // One button instead of two -- pick between "YouTube embed" and
    // "Instagram embed" was removed as a decision Asher had to make every
    // time; the URL itself already says which platform it's from, so this
    // one type figures that out at render time (isInstagramUrl() /
    // getYouTubeId() in portableTextComponents.tsx) instead of asking.
    // Ordered ahead of Reusable snippet -- Asher reaches for this often
    // enough that it was getting buried in the toolbar's "..." overflow.
    defineArrayMember({
      type: 'object',
      name: 'embed',
      title: 'Embed (YouTube / Instagram)',
      icon: PlayIcon,
      fields: [
        defineField({
          name: 'url',
          title: 'URL',
          type: 'url',
          description: 'Paste a YouTube video URL or an Instagram post URL -- which one it is gets figured out automatically.',
          validation: (rule) => rule.required(),
        }),
      ],
      preview: {
        select: {url: 'url'},
        prepare: ({url}) => {
          const platform = /instagram\.com/i.test(url || '') ? 'Instagram' : 'YouTube'
          return {title: `${platform} embed`, subtitle: url}
        },
      },
    }),
    // An object holding a reference, NOT a bare `reference` block: with a bare reference block,
    // two of them in one post were linked in the editor (picking a snippet in one changed the
    // other). Objects are what every other block here uses, and they edit independently.
    // Old posts stored it as a bare reference (_ref on the block itself); the queries read both
    // shapes (coalesce(snippet, @)) and scripts/migrate-snippet-refs.mjs converts the old ones.
    defineArrayMember({
      type: 'object',
      name: 'snippetRef',
      title: 'Reusable snippet',
      icon: ComponentIcon,
      fields: [
        defineField({
          name: 'snippet',
          title: 'Snippet',
          type: 'reference',
          to: [{type: 'snippet'}],
          validation: (rule) => rule.required(),
        }),
      ],
      preview: {
        select: {title: 'snippet.title', kind: 'snippet.snippetType'},
        prepare: ({title, kind}) => ({title: title || 'Reusable snippet', subtitle: kind ? `Snippet · ${kind}` : 'Pick a snippet', media: ComponentIcon}),
      },
    }),
  ],
})
