import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access'
import { usersLifecycle } from './lifecycle'
import { usersFields } from './fields'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: authenticated,
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    group: 'Website',
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
  },
  auth: {
    useAPIKey: true,
  },
  hooks: usersLifecycle,
  fields: usersFields,
  timestamps: true,
  versions: false,
  authorship: false,
}
