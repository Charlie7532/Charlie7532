'use client'

import React from 'react'
import { Settings } from 'lucide-react'
import { FilteredNavTab, type NavTabGroup } from './FilteredNavTab'

const settingsGroups: NavTabGroup[] = [
  {
    label: 'Site & Access',
    globals: ['site-settings', 'header', 'footer'],
    collections: ['users', 'user-avatar'],
  },
]

export const SettingsTab: React.FC = () => <FilteredNavTab groups={settingsGroups} />

export const SettingsTabIcon: React.FC = () => <Settings size={18} strokeWidth={1.75} />
