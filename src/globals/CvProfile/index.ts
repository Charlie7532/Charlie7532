import type { GlobalConfig } from 'payload'

import { anyone } from '@/access/anyone'
import { authenticated } from '@/access/authenticated'
import { cvProfileFields } from './fields'

export const CvProfile: GlobalConfig = {
  slug: 'cv-profile',
  label: 'CV Profile',
  access: {
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'CV Builder',
    description:
      'Your personal identity, contact details, profile photo, default education, and languages shared across all CVs.',
  },
  fields: cvProfileFields,
  versions: false,
  authorship: false,
}
