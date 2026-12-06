import type { Block } from 'payload'

export const ImageGalleryBlock: Block = {
  slug: 'imageGallery',
  interfaceName: 'ImageGalleryBlock',
  labels: {
    singular: 'Image Gallery',
    plural: 'Image Galleries',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Images',
          fields: [
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              label: 'Images',
              minRows: 1,
              maxRows: 24,
              required: true,
              admin: {
                description:
                  'Select or upload multiple images for this gallery. Drag to reorder.',
              },
            },
          ],
        },
        {
          label: 'Settings',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'layout',
                  type: 'select',
                  label: 'Gallery Layout',
                  defaultValue: 'grid',
                  options: [
                    { label: 'Perfect Grid', value: 'grid' },
                    { label: 'Brick / Masonry', value: 'masonry' },
                    { label: 'Smart Collage (Auto-Fit)', value: 'collage' },
                  ],
                  admin: {
                    width: '50%',
                    description:
                      'Smart Collage reorders horizontal & vertical images to stack 2 horizontals beside 1 vertical.',
                  },
                },
                {
                  name: 'columns',
                  type: 'select',
                  label: 'Max Columns',
                  defaultValue: '3',
                  options: [
                    { label: '2 Columns', value: '2' },
                    { label: '3 Columns', value: '3' },
                    { label: '4 Columns', value: '4' },
                    { label: '5 Columns', value: '5' },
                  ],
                  admin: {
                    width: '50%',
                    condition: (_, siblingData) =>
                      !siblingData?.layout ||
                      siblingData.layout === 'grid' ||
                      siblingData.layout === 'masonry',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'aspectRatio',
                  type: 'select',
                  label: 'Tile Aspect Ratio',
                  defaultValue: '4/3',
                  options: [
                    { label: '4:3 (Classic)', value: '4/3' },
                    { label: '16:9 (Widescreen)', value: '16/9' },
                    { label: '1:1 (Square)', value: '1/1' },
                    { label: '3:2 (Photo)', value: '3/2' },
                    { label: '3:4 (Portrait)', value: '3/4' },
                  ],
                  admin: {
                    width: '50%',
                    condition: (_, siblingData) =>
                      !siblingData?.layout || siblingData.layout === 'grid',
                  },
                },
                {
                  name: 'gap',
                  type: 'select',
                  label: 'Spacing',
                  defaultValue: 'md',
                  options: [
                    { label: 'None', value: 'none' },
                    { label: 'Small', value: 'sm' },
                    { label: 'Medium', value: 'md' },
                    { label: 'Large', value: 'lg' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'showBorder',
              type: 'checkbox',
              label: 'Show image borders',
              defaultValue: false,
              admin: {
                description:
                  'Add a subtle border around each image cell to emphasise the grid structure.',
              },
            },
          ],
        },
      ],
    },
  ],
}
