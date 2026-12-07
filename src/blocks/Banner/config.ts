import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { createBlockPaddingRow } from '@/fields/blockSpacing'

export const Banner: Block = {
  slug: 'banner',
  imageURL: '/assets/blocks/banner-block.svg',
  imageAltText: 'A banner notification block with style variants',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'content',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                  ]
                },
              }),
              label: false,
              required: true,
            },
          ],
        },
        {
          label: 'Settings',
          fields: [
            {
              name: 'style',
              type: 'select',
              defaultValue: 'info',
              options: [
                { label: 'Info', value: 'info' },
                { label: 'Warning', value: 'warning' },
                { label: 'Error', value: 'error' },
                { label: 'Success', value: 'success' },
                { label: 'Callout (centered card)', value: 'callout' },
              ],
              required: true,
            },
            createBlockPaddingRow('md', 'md'),
          ],
        },
      ],
    },
  ],
  interfaceName: 'BannerBlock',
}
