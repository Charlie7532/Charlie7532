import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache, ViewTransition } from 'react'
import PostArticle from '@/components/PostArticle'
import { type TocPosition } from '@/components/TableOfContents'

import type { Post } from '@/payload-types'

import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import { getLocale } from '@/utilities/getLocale'
import type { AppLocale } from '@/providers/Locale/shared'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = posts.docs.map(({ slug }) => {
    return { slug }
  })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const [{ isEnabled: draft }, locale, { slug = '' }] = await Promise.all([
    draftMode(),
    getLocale(),
    paramsPromise,
  ])
  const url = '/posts/' + slug
  const post = await queryPostBySlug({ slug, locale })

  if (!post) return <PayloadRedirects url={url} />

  // Configure table of contents position:
  // 'left' - TOC on the left side
  // 'right' - TOC on the right side  
  // 'none' - No TOC, simple centered layout
  const tocPosition: TocPosition = 'left'

  return (
    <ViewTransition
      enter={{ 'nav-forward': 'vt-detail-enter', default: 'none' }}
      exit={{ 'nav-back': 'vt-detail-exit', default: 'none' }}
      default="none"
    >
      <article className="pb-16">
        <PageClient />

        {/* Allows redirects for valid pages too */}
        <PayloadRedirects disableNotFound url={url} />

        {draft && <LivePreviewListener />}

        <PostHero post={post} />

        <PostArticle post={post} tocPosition={tocPosition} />
      </article>
    </ViewTransition>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const [locale, { slug = '' }] = await Promise.all([getLocale(), paramsPromise])
  const post = await queryPostBySlug({ slug, locale })

  return generateMeta({ doc: post })
}

const queryPostBySlug = cache(async ({ slug, locale }: { slug: string; locale: AppLocale }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    locale,
    fallbackLocale: 'en',
    overrideAccess: draft,
    pagination: false,
    depth: 2, // Ensure relationships are populated (heroImage, categories, etc.)
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
