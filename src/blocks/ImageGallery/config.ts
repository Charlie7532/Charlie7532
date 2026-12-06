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
              name: 'showBorder',
              type: 'checkbox',
              label: 'Show image borders',
              defaultValue: false,
              admin: {
                description:
                  'Add a subtle border around each image cell to emphasise the mosaic grid structure.',
              },
            },
          ],
        },
      ],
    },
  ],
}
