import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import { unstable_cache } from 'next/cache'
import React, { cache, ViewTransition } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import { getLocale } from '@/utilities/getLocale'
import type { AppLocale } from '@/providers/Locale/shared'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { InteractiveWordmark } from '@/components/InteractiveWordmark'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = pages.docs
    ?.filter((doc) => {
      return doc.slug !== 'home'
    })
    .map(({ slug }) => {
      return { slug }
    })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const [{ isEnabled: draft }, locale, { slug = 'home' }] = await Promise.all([
    draftMode(),
    getLocale(),
    paramsPromise,
  ])
  const url = '/' + slug

  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug,
    locale,
  })

  // Remove this code once your website is seeded
  if (!page && slug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page

  return (
    <ViewTransition
      enter={{ 'nav-back': 'vt-archive-enter', default: 'none' }}
      exit={{ 'nav-forward': 'vt-archive-exit', default: 'none' }}
      default="none"
    >
      <article className="pt-16 pb-24">
        <PageClient />
        {/* Allows redirects for valid pages too */}
        <PayloadRedirects disableNotFound url={url} />

        {draft && <LivePreviewListener />}

        <RenderHero {...hero} />
        <RenderBlocks blocks={layout} />
        <InteractiveWordmark />
      </article>
    </ViewTransition>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const [locale, { slug = 'home' }] = await Promise.all([getLocale(), paramsPromise])
  const page = await queryPageBySlug({
    slug,
    locale,
  })

  return generateMeta({ doc: page })
}

async function fetchPublishedPageBySlug(slug: string, locale: AppLocale) {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1,
    locale,
    fallbackLocale: 'en',
    pagination: false,
    overrideAccess: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
}

const queryPageBySlug = cache(async ({ slug, locale }: { slug: string; locale: AppLocale }) => {
  const { isEnabled: draft } = await draftMode()

  if (draft) {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'pages',
      draft: true,
      limit: 1,
      locale,
      fallbackLocale: 'en',
      pagination: false,
      overrideAccess: true,
      where: {
        slug: {
          equals: slug,
        },
      },
    })
    return result.docs?.[0] || null
  }

  const getCached = unstable_cache(
    async () => fetchPublishedPageBySlug(slug, locale),
    ['page-by-slug', slug, locale],
    {
      tags: ['pages', `page-${slug}`, 'posts', 'projects'],
      revalidate: 300,
    },
  )

  return getCached()
})
