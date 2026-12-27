import { Field } from 'payload'

import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { AppStoreBadgesBlock } from '../../blocks/AppStoreBadges/config'
import { Banner } from '../../blocks/Banner/config'
import { Code } from '../../blocks/Code/config'
import { FeatureCardsBlock } from '../../blocks/FeatureCards/config'
import { IconGridBlock } from '../../blocks/IconGrid/config'
import { ImageGalleryBlock } from '../../blocks/ImageGallery/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { TextSection } from '../../blocks/TextSection/config'
import { TwoColumnTextImageBlock } from '../../blocks/TwoColumnTextImage/config'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const postsFields: Field[] = [
  {
    name: 'title',
    type: 'text',
    required: true,
    localized: true,
  },
  {
    type: 'tabs',
    tabs: [
      {
        fields: [
          {
            name: 'heroImage',
            type: 'upload',
            relationTo: 'media',
          },
          {
            name: 'content',
            type: 'richText',
            localized: true,
            editor: lexicalEditor({
              features: ({ rootFeatures }) => {
                return [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  BlocksFeature({
                    blocks: [
                      AppStoreBadgesBlock,
                      Banner,
                      Code,
                      FeatureCardsBlock,
                      IconGridBlock,
                      ImageGalleryBlock,
                      MediaBlock,
                      TextSection,
                      TwoColumnTextImageBlock,
                    ],
                  }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                  HorizontalRuleFeature(),
                ]
              },
            }),
            label: false,
            required: true,
          },
        ],
        label: 'Content',
      },
      {
        fields: [
          {
            name: 'relatedPosts',
            type: 'relationship',
            admin: {
              position: 'sidebar',
            },
            filterOptions: ({ id }) => {
              return {
                id: {
                  not_in: [id],
                },
              }
            },
            hasMany: true,
            relationTo: 'posts',
          },
          {
            name: 'categories',
            type: 'relationship',
            admin: {
              position: 'sidebar',
            },
            hasMany: true,
            relationTo: 'categories',
          },
        ],
        label: 'Meta',
      },
      {
        name: 'meta',
        label: 'SEO',
        localized: true,
        fields: [
          OverviewField({
            titlePath: 'meta.title',
            descriptionPath: 'meta.description',
            imagePath: 'meta.image',
          }),
          MetaTitleField({
            hasGenerateFn: true,
          }),
          MetaImageField({
            relationTo: 'media',
          }),
          MetaDescriptionField({}),
          PreviewField({
            hasGenerateFn: true,
            titlePath: 'meta.title',
            descriptionPath: 'meta.description',
          }),
        ],
      },
    ],
  },
  {
    name: 'publishedAt',
    type: 'date',
    admin: {
      date: {
        pickerAppearance: 'dayAndTime',
      },
      position: 'sidebar',
    },
    hooks: {
      beforeChange: [
        ({ siblingData, value }) => {
          if (siblingData._status === 'published' && !value) {
            return new Date()
          }
          return value
        },
      ],
    },
  },
  {
    name: 'authors',
    type: 'relationship',
    admin: {
      position: 'sidebar',
    },
    hasMany: true,
    relationTo: 'users',
  },
  {
    name: 'populatedAuthors',
    type: 'array',
    access: {
      update: () => false,
    },
    admin: {
      disabled: true,
      readOnly: true,
    },
    fields: [
      {
        name: 'id',
        type: 'text',
      },
      {
        name: 'name',
        type: 'text',
      },
    ],
  },
  {
    name: 'slug',
    type: 'slug',
    useAsSlug: 'title',
  },
]
