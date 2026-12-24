import {LinkIcon} from '@sanity/icons/Link'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {LinkPageItemsInput} from '../components/LinkPageItemsInput'

// Singleton -- see structure.tsx, same "always open this exact document"
// pattern as siteSettingsType/aiPromptSettingsType.
//
// Replaces the first version of this feature (a `showOnLinkPage` boolean on
// postType, shipped earlier the same day): Asher wanted real control per
// card -- pick any image from Media (not necessarily a post's current Main
// Image) and choose exactly where it goes (a post on this site, or any
// external URL) -- not "this card is always this post's own image/URL, on
// or off." A manually-ordered array here (drag to reorder in Studio)
// replaces the old publishedAt-desc-across-flagged-posts ordering, since
// these cards are curated one at a time, not derived.
//
// No manual title/caption fields, on purpose -- every card either links to
// a post (which already has its own title, shown live on the card) or an
// external URL (rare enough not to be worth a whole extra field for right
// now). Asked for directly: "No need for title and caption since this is a
// redirect to my posts."
export const linkPageType = defineType({
  name: 'linkPage',
  title: 'Link Page (asheraw.com/link)',
  type: 'document',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      readOnly: true,
      hidden: true,
      initialValue: 'Link Page',
    }),
    defineField({
      name: 'items',
      title: 'Cards',
      type: 'array',
      description: 'Shown top-left first, in this order -- drag to reorder. New cards take the first unpinned spot (top-left) and start on your newest post that has no card yet. Pinned cards stay where they are. Click a card to edit it.',
      // A real 3-column preview grid matching the live /link page almost
      // exactly (same aspect-[3/4] tiles, same title overlay), not
      // Sanity's built-in `layout: 'grid'` option -- that auto-fits tiles
      // by available panel width (however many ~100px tiles fit, not a
      // fixed count), which can't be pinned to match the live page's fixed
      // 3-column grid (Asher's own ask, 2026-09-06: "almost WYSIWYG").
      components: {input: LinkPageItemsInput},
      of: [
        defineArrayMember({
          type: 'object',
          name: 'linkItem',
          icon: LinkIcon,
          fields: [
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              options: {hotspot: true},
              description: 'Pick any image from Media -- reuse a post\'s existing photo, or upload/choose something different (e.g. a screenshot of the actual Instagram post).',
              validation: (rule) => rule.required(),
              fields: [
                defineField({name: 'alt', type: 'string', title: 'Alternative text'}),
              ],
            }),
            defineField({
              name: 'linkType',
              title: 'Links to',
              type: 'string',
              options: {
                list: [
                  {title: 'A post on this site', value: 'post'},
                  {title: 'A page on this site (e.g. Services)', value: 'page'},
                  {title: 'An external URL', value: 'external'},
                ],
                layout: 'radio',
              },
              initialValue: 'post',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'post',
              title: 'Post',
              type: 'reference',
              to: [{type: 'post'}],
              weak: true, // lets a card point at a scheduled post before it is published
              hidden: ({parent}) => (parent as {linkType?: string})?.linkType !== 'post',
              validation: (rule) =>
                rule.custom((value, context) => {
                  const parent = context.parent as {linkType?: string} | undefined
                  if (parent?.linkType === 'post' && !value) return 'Pick a post, or switch "Links to" to an external URL.'
                  return true
                }),
            }),
            defineField({
              name: 'page',
              title: 'Page',
              type: 'reference',
              to: [{type: 'page'}],
              description: 'Only published pages can be picked.',
              hidden: ({parent}) => (parent as {linkType?: string})?.linkType !== 'page',
              validation: (rule) =>
                rule.custom((value, context) => {
                  const parent = context.parent as {linkType?: string} | undefined
                  if (parent?.linkType === 'page' && !value) return 'Pick a page, or switch "Links to" to something else.'
                  return true
                }),
            }),
            defineField({
              name: 'label',
              title: 'Card text (optional)',
              type: 'string',
              description: 'The words shown on the card. Blank uses the post or page title; external links then show no text.',
            }),
            defineField({
              name: 'externalUrl',
              title: 'External URL',
              type: 'url',
              hidden: ({parent}) => (parent as {linkType?: string})?.linkType !== 'external',
              validation: (rule) =>
                rule.custom((value, context) => {
                  const parent = context.parent as {linkType?: string} | undefined
                  if (parent?.linkType === 'external' && !value) return 'Add a URL, or switch "Links to" back to a post.'
                  return true
                }).uri({scheme: ['http', 'https']}),
            }),
            // Set from the card editor (LinkPageItemsInput); ordering rules are in linkOrder.ts.
            defineField({name: 'pinned', title: 'Pinned in place', type: 'boolean'}),
          ],
          preview: {
            select: {media: 'image', postTitle: 'post.title', pageTitle: 'page.title', label: 'label', linkType: 'linkType', externalUrl: 'externalUrl'},
            prepare: ({media, postTitle, pageTitle, label, linkType, externalUrl}) => ({
              title: label || (linkType === 'external' ? externalUrl || 'No URL set' : linkType === 'page' ? pageTitle || 'No page picked' : postTitle || 'No post picked'),
              subtitle: linkType === 'external' ? 'External link' : linkType === 'page' ? 'Page on this site' : 'Post on this site',
              media,
            }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {items: 'items'},
    prepare: ({items}) => ({title: 'Link Page', subtitle: `${(items as unknown[] | undefined)?.length ?? 0} card(s)`}),
  },
})
