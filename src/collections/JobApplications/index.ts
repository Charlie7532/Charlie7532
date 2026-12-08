import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { createLivePreview, createPreviewURL } from '@/shared/infrastructure/payload/preview/createPreview'
import { generateCoverLetterEndpoint } from '@/modules/cv-builder/interface/api/generateCoverLetterEndpoint'
import { generateCvEndpoint } from '@/modules/cv-builder/interface/api/generateCvEndpoint'
import { jobApplicationsFields } from './fields'
import { jobApplicationsLifecycle } from './lifecycle'

export const JobApplications: CollectionConfig = {
  slug: 'job-applications',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: 'CV Builder',
    defaultColumns: ['jobTitle', 'company', 'parentCv', 'atsScore', 'aiStatus', 'status', 'updatedAt'],
    components: {
      edit: {
        PreviewButton: '@/modules/cv-builder/interface/components/CvPreviewActions#CvPreviewActions',
      },
    },
    livePreview: createLivePreview('job-applications'),
    preview: createPreviewURL('job-applications'),
    useAsTitle: 'jobTitle',
  },
  endpoints: [generateCvEndpoint, generateCoverLetterEndpoint],
  fields: jobApplicationsFields,
  hooks: jobApplicationsLifecycle,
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
