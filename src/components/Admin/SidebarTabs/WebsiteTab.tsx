'use client'

import React from 'react'
import { Globe } from 'lucide-react'
import { FilteredNavTab, type NavTabGroup } from './FilteredNavTab'

const websiteGroups: NavTabGroup[] = [
  {
    label: 'Pages & Content',
    collections: ['pages', 'posts', 'media', 'categories', 'testimonials'],
  },
  {
    label: 'Navigation & Forms',
    globals: ['header', 'footer'],
    collections: ['forms', 'form-submissions', 'redirects', 'search'],
  },
]

export const WebsiteTab: React.FC = () => <FilteredNavTab groups={websiteGroups} />

export const WebsiteTabIcon: React.FC = () => <Globe size={18} strokeWidth={1.75} />
