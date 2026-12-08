import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { createLivePreview, createPreviewURL } from '@/shared/infrastructure/payload/preview/createPreview'
import { cvsFields } from './fields'
import { cvsLifecycle } from './lifecycle'

export const CVs: CollectionConfig = {
  slug: 'cvs',
  labels: {
    singular: 'CV',
    plural: "CV's",
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: 'CV Builder',
    defaultColumns: ['title', 'template', 'slug', 'isDefault', 'updatedAt'],
    components: {
      edit: {
        PreviewButton: '@/modules/cv-builder/interface/components/CvPreviewActions#CvPreviewActions',
      },
    },
    livePreview: createLivePreview('cvs'),
    preview: createPreviewURL('cvs'),
    useAsTitle: 'title',
  },
  fields: cvsFields,
  hooks: cvsLifecycle,
  versions: {
    drafts: {
      autosave: {
        interval: 100,
      },
      schedulePublish: false,
    },
    maxPerDoc: 50,
  },
  authorship: false,
}