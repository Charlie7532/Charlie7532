import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getCachedSiteSettings } from '@/utilities/getSiteSettings'
import { getLocale } from '@/utilities/getLocale'
import React from 'react'

import type { Header } from '@/payload-types'

export async function Header() {
  const locale = await getLocale()
  const headerData = (await getCachedGlobal('header', 1, locale)()) ?? ({} as Header)
  const siteSettings = await getCachedSiteSettings(1)()

  return <HeaderClient data={headerData} siteSettings={siteSettings} />
}
