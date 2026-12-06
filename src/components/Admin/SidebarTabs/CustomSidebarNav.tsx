import React from 'react'
import type { PayloadRequest, ServerProps } from 'payload'
import {
  NavSidebarToggle,
  NavWrapper,
  SettingsMenuButton,
  SidebarTabsClient,
  UserMenu,
} from '@payloadcms/ui'
import { getNavPrefs } from '@payloadcms/ui/rsc'

import SidebarHomeButton from '@/components/SidebarHomeButton'
import { WebsiteTab, WebsiteTabIcon } from './WebsiteTab'
import { PortfolioTab, PortfolioTabIcon } from './PortfolioTab'
import { SettingsTab, SettingsTabIcon } from './SettingsTab'

const baseClass = 'nav'

type CustomNavProps = ServerProps & {
  CustomAvatar?: React.ReactNode
  CustomLogoutButton?: React.ReactNode
  req?: PayloadRequest
  settingsItemGroups?: any
}

export const CustomSidebarNav: React.FC<CustomNavProps> = async ({
  CustomAvatar,
  CustomLogoutButton,
  req,
  settingsItemGroups,
}) => {
  const navPreferences = req ? await getNavPrefs(req) : undefined

  const tabs = [
    {
      slug: 'website',
      label: 'Website',
      icon: <WebsiteTabIcon />,
      isDefaultActive: true,
      lazyLoadable: false,
    },
    {
      slug: 'portfolio',
      label: 'Portfolio & CVs',
      icon: <PortfolioTabIcon />,
      lazyLoadable: false,
    },
    {
      slug: 'settings',
      label: 'Settings',
      icon: <SettingsTabIcon />,
      lazyLoadable: false,
    },
  ]

  const validSlugs = new Set(tabs.map((t) => t.slug))
  const savedTab = navPreferences?.activeTab
  const initialActiveTabID =
    savedTab && validSlugs.has(savedTab) ? savedTab : 'website'

  const initialTabContents: Record<string, React.ReactNode> = {
    website: <WebsiteTab />,
    portfolio: <PortfolioTab />,
    settings: <SettingsTab />,
  }

  return (
    <NavWrapper
      baseClass={baseClass}
      header={
        <div className={`${baseClass}__header`}>
          <UserMenu
            CustomAvatar={CustomAvatar}
            CustomLogoutButton={CustomLogoutButton}
            settingsItemGroups={settingsItemGroups}
            showTitle
          />
          <NavSidebarToggle baseClass={baseClass} />
        </div>
      }
    >
      <nav className={`${baseClass}__wrap`}>
        <SidebarHomeButton />
        <SidebarTabsClient
          baseClass="sidebar-tabs"
          initialActiveTabID={initialActiveTabID}
          initialTabContents={initialTabContents}
          tabs={tabs}
        />
        <div className={`${baseClass}__controls`}>
          <SettingsMenuButton settingsMenu={[]} />
        </div>
      </nav>
    </NavWrapper>
  )
}

export default CustomSidebarNav
