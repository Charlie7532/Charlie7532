'use client'

import React from 'react'
import { Briefcase } from 'lucide-react'
import { FilteredNavTab, type NavTabGroup } from './FilteredNavTab'

const portfolioGroups: NavTabGroup[] = [
  {
    label: 'Portfolio',
    collections: ['projects', 'clients', 'institutes', 'technologies', 'tech-categories'],
  },
  {
    label: 'CV Builder',
    globals: ['cv-profile'],
    collections: ['cvs', 'job-applications'],
  },
]

export const PortfolioTab: React.FC = () => <FilteredNavTab groups={portfolioGroups} />

export const PortfolioTabIcon: React.FC = () => <Briefcase size={18} strokeWidth={1.75} />
