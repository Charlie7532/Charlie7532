import React, { ViewTransition } from 'react'
import type { Metadata } from 'next'
import { LandingPage } from '@/modules/landing/interface/LandingPage'
import { getLandingContent } from '@/modules/landing/domain/content'
import { getLocale } from '@/utilities/getLocale'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const { meta } = getLandingContent(locale)

  return {
    title: meta.title,
    description: meta.description,
    openGraph: {
      title: meta.title,
      description: meta.ogDescription,
      images: [{ url: '/photos/image.png' }],
    },
  }
}

export default function HomePage() {
  return (
    <ViewTransition
      enter={{ 'nav-back': 'vt-archive-enter', default: 'none' }}
      exit={{ 'nav-forward': 'vt-archive-exit', default: 'none' }}
      default="none"
    >
      <div>
        <LandingPage />
      </div>
    </ViewTransition>
  )
}

// Previous Payload template (kept for reference):
// import PageTemplate, { generateMetadata } from './[slug]/page'
// export default PageTemplate
// export { generateMetadata }
