import {defineArrayMember, defineField} from 'sanity'
import {ImageAreasInput} from '../components/ImageAreasInput'

// The "Clickable areas" field, shared by the image block in post/page text and by a Page's top image.
// Boxes are drawn on the picture (ImageAreasInput); rendering is in ImageAreaLinks.tsx.
export const imageAreasField = (extra: {fieldset?: string; hidden?: (ctx: {parent?: unknown}) => boolean} = {}) =>
  defineField({
    name: 'areas',
    title: 'Clickable areas (optional)',
    type: 'array',
    fieldset: extra.fieldset,
    hidden: extra.hidden as never,
    description: 'Draw boxes on the image, then choose where each one goes. Visitors click a box to jump to a section or open a link.',
    components: {input: ImageAreasInput},
    of: [
      defineArrayMember({
        type: 'object',
        name: 'imageArea',
        fields: [
          defineField({name: 'x', type: 'number', hidden: true}),
          defineField({name: 'y', type: 'number', hidden: true}),
          defineField({name: 'w', type: 'number', hidden: true}),
          defineField({name: 'h', type: 'number', hidden: true}),
          defineField({name: 'linkType', type: 'string', hidden: true, initialValue: 'heading'}),
          defineField({name: 'headingKey', type: 'string', hidden: true}),
          defineField({name: 'url', type: 'url', hidden: true}),
        ],
      }),
    ],
  })
