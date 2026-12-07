import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { createBlockPaddingRow } from '@/fields/blockSpacing'

export const TwoColumnTextImageBlock: Block = {
  slug: 'twoColumnTextImage',
  imageURL: '/assets/blocks/two-column-text-image-block.svg',
  imageAltText: 'A two-column layout with text and image',
  labels: {
    singular: 'Two Column Text Image',
    plural: 'Two Column Text Images',
  },

  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'richText',
              type: 'richText',
              label: 'Rich Text Content',
              required: true,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3'] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                  ]
                },
              }),
            },
            {
              name: 'media',
              type: 'upload',
              relationTo: 'media',
              label: 'Image',
              required: true,
            },
            {
              name: 'links',
              type: 'array',
              label: 'Call-to-Action Links',
              maxRows: 3,
              fields: [
                {
                  name: 'type',
                  type: 'radio',
                  options: [
                    {
                      label: 'Internal Link',
                      value: 'reference',
                    },
                    {
                      label: 'Custom URL',
                      value: 'custom',
                    },
                  ],
                  defaultValue: 'reference',
                  admin: {
                    layout: 'horizontal',
                  },
                },
                {
                  name: 'reference',
                  type: 'relationship',
                  relationTo: ['pages'],
                  required: true,
                  admin: {
                    condition: (_: any, siblingData: any) => siblingData?.type === 'reference',
                  },
                },
                {
                  name: 'url',
                  type: 'text',
                  label: 'Custom URL',
                  required: true,
                  admin: {
                    condition: (_: any, siblingData: any) => siblingData?.type === 'custom',
                  },
                },
                {
                  name: 'label',
                  type: 'text',
                  label: 'Link Label',
                  required: true,
                },
                {
                  name: 'appearance',
                  type: 'select',
                  defaultValue: 'primary',
                  options: [
                    {
                      label: 'Default',
                      value: 'default',
                    },
                    {
                      label: 'Primary',
                      value: 'primary',
                    },
                    {
                      label: 'Secondary',
                      value: 'secondary',
                    },
                    {
                      label: 'Outline',
                      value: 'outline',
                    },
                    {
                      label: 'Link',
                      value: 'link',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Settings',
          fields: [
            {
              name: 'imagePosition',
              type: 'radio',
              label: 'Image Position',
              options: [
                {
                  label: 'Left',
                  value: 'left',
                },
                {
                  label: 'Right',
                  value: 'right',
                },
              ],
              defaultValue: 'right',
              admin: {
                layout: 'horizontal',
                description: 'Choose whether the image appears on the left or right side of the text',
              },
            },
            {
              name: 'imageStyle',
              type: 'select',
              label: 'Image Style',
              defaultValue: 'cover',
              admin: {
                description: 'Cover crops/fills the container. Contain shows the full image without cropping (no shadow or border).',
              },
              options: [
                { label: 'Cover (cropped, with shadow)', value: 'cover' },
                { label: 'Contain (full image, no shadow)', value: 'contain' },
              ],
            },
            createBlockPaddingRow('md', 'md'),
          ],
        },
      ],
    },
  ],
}
