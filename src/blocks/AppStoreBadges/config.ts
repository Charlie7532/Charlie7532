import type { Block } from 'payload'
import { createBlockPaddingRow } from '@/fields/blockSpacing'

const validateOptionalHttpUrl = (value: string | null | undefined): true | string => {
  if (!value || value.trim() === '') return true
  try {
    const parsed = new URL(value.trim())
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return true
    }
    return 'Please enter a valid http:// or https:// URL.'
  } catch {
    return 'Please enter a valid http:// or https:// URL.'
  }
}

export const AppStoreBadgesBlock: Block = {
  slug: 'appStoreBadges',
  interfaceName: 'AppStoreBadgesBlock',
  labels: {
    singular: 'App Store Badges',
    plural: 'App Store Badges',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'heading',
              type: 'text',
              label: 'Heading (Optional)',
              admin: {
                placeholder: 'e.g. Available on iOS & Android',
              },
            },
            {
              name: 'description',
              type: 'text',
              label: 'Description (Optional)',
              admin: {
                placeholder: 'e.g. Download the native app for iPhone and Android.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'showAppStore',
                  type: 'checkbox',
                  label: 'Show App Store Badge',
                  defaultValue: true,
                  admin: { width: '35%' },
                },
                {
                  name: 'appStoreUrl',
                  type: 'text',
                  label: 'App Store URL (Optional)',
                  validate: validateOptionalHttpUrl,
                  admin: {
                    width: '65%',
                    placeholder: 'https://apps.apple.com/app/...',
                    condition: (_, siblingData) => siblingData?.showAppStore !== false,
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'showGooglePlay',
                  type: 'checkbox',
                  label: 'Show Google Play Badge',
                  defaultValue: true,
                  admin: { width: '35%' },
                },
                {
                  name: 'googlePlayUrl',
                  type: 'text',
                  label: 'Google Play URL (Optional)',
                  validate: validateOptionalHttpUrl,
                  admin: {
                    width: '65%',
                    placeholder: 'https://play.google.com/store/apps/details?id=...',
                    condition: (_, siblingData) => siblingData?.showGooglePlay !== false,
                  },
                },
              ],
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
                  name: 'alignment',
                  type: 'select',
                  label: 'Alignment',
                  defaultValue: 'center',
                  admin: { width: '50%' },
                  options: [
                    { label: 'Left', value: 'left' },
                    { label: 'Center', value: 'center' },
                    { label: 'Right', value: 'right' },
                  ],
                },
                {
                  name: 'size',
                  type: 'select',
                  label: 'Badge Size',
                  defaultValue: 'md',
                  admin: { width: '50%' },
                  options: [
                    { label: 'Small', value: 'sm' },
                    { label: 'Medium', value: 'md' },
                    { label: 'Large', value: 'lg' },
                  ],
                },
              ],
            },
            {
              name: 'wrapInCard',
              type: 'checkbox',
              label: 'Wrap in raised card',
              defaultValue: false,
              admin: {
                description: 'Place the badges inside a subtle neumorphic card container.',
              },
            },
            createBlockPaddingRow('md', 'md'),
          ],
        },
      ],
    },
  ],
}
