'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import { Link, NavGroup, useConfig, useTranslation } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'

export type NavTabGroup = {
  label: string
  collections?: string[]
  globals?: string[]
}

type Props = {
  groups: NavTabGroup[]
}

function resolveLabel(
  label: unknown,
  language: string,
  fallback: string,
): string {
  if (typeof label === 'string') return label
  if (label && typeof label === 'object') {
    const record = label as Record<string, string | undefined>
    return record[language] ?? record.en ?? Object.values(record)[0] ?? fallback
  }
  return fallback
}

export const FilteredNavTab: React.FC<Props> = ({ groups }) => {
  const pathname = usePathname()
  const { config } = useConfig()
  const { i18n } = useTranslation()
  const adminRoute = config.routes.admin

  const collectionMap = new Map<string, (typeof config.collections)[number]>(
    config.collections.map((c) => [c.slug, c]),
  )
  const globalMap = new Map<string, (typeof config.globals)[number]>(
    config.globals.map((g) => [g.slug, g]),
  )

  return (
    <>
      {groups.map((group) => {
        const items: Array<{ href: string; id: string; label: string }> = []

        for (const slug of group.collections ?? []) {
          const col = collectionMap.get(slug)
          if (!col) continue
          const href = formatAdminURL({ adminRoute, path: `/collections/${slug}` })
          items.push({
            href,
            id: `sidebar-tab-nav-${slug}`,
            label: resolveLabel(col.labels?.plural, i18n.language, slug),
          })
        }

        for (const slug of group.globals ?? []) {
          const glob = globalMap.get(slug)
          if (!glob) continue
          const href = formatAdminURL({ adminRoute, path: `/globals/${slug}` })
          items.push({
            href,
            id: `sidebar-tab-nav-global-${slug}`,
            label: resolveLabel(glob.label, i18n.language, slug),
          })
        }

        if (items.length === 0) return null

        return (
          <NavGroup isOpen key={group.label} label={group.label}>
            {items.map((item) => {
              const isActive =
                pathname.startsWith(item.href) &&
                ['/', undefined].includes(pathname[item.href.length])
              const linkClass = `nav__link${isActive ? ' nav__link--selected' : ''}`

              return (
                <div className="nav__link-wrapper" key={item.id}>
                  <Link
                    aria-current={
                      isActive ? (pathname === item.href ? 'page' : 'location') : undefined
                    }
                    className={linkClass}
                    href={item.href}
                    id={item.id}
                    prefetch={false}
                  >
                    <span className="nav__link-label">{item.label}</span>
                  </Link>
                </div>
              )
            })}
          </NavGroup>
        )
      })}
    </>
  )
}
