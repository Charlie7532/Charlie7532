import type { Block } from 'payload'
import { createBlockPaddingRow } from '@/fields/blockSpacing'

export const FeatureCardsBlock: Block = {
  slug: 'featureCards',
  interfaceName: 'FeatureCardsBlock',
  imageURL: '/assets/blocks/feature-cards-block.svg',
  imageAltText: 'Feature cards with images in a grid layout',
  labels: {
    singular: 'Feature Cards',
    plural: 'Feature Cards',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'features',
              type: 'array',
              label: 'Cards',
              minRows: 1,
              maxRows: 6,
              required: true,
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: '@/blocks/FeatureCards/RowLabel#RowLabel',
                },
              },
              fields: [
                {
                  name: 'image',
                  label: 'Image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'title',
                  type: 'text',
                  label: 'Title',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Description',
                },
              ],
            },
          ],
        },
        {
          label: 'Settings',
          fields: [
            {
              name: 'columns',
              type: 'select',
              label: 'Columns',
              defaultValue: 'auto',
              options: [
                { label: 'Auto (3 for 3 cards, 2 otherwise)', value: 'auto' },
                { label: '2 Columns', value: '2' },
                { label: '3 Columns', value: '3' },
                { label: '4 Columns', value: '4' },
              ],
            },
            createBlockPaddingRow('md', 'md'),
          ],
        },
      ],
    },
  ],
}
