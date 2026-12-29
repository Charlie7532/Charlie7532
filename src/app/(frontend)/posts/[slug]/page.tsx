import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import { unstable_cache } from 'next/cache'
import React, { cache } from 'react'
import PostArticle from '@/components/PostArticle'
import { PostRelatedContent } from '@/components/PostRelatedContent'
import { getRelatedContentForPost } from '@/collections/Posts/application/useCases/getRelatedContentForPost'
import { PostServerHeroBridge } from '@/components/DetailShell/PostDetailShell'
import { type TocPosition } from '@/components/TableOfContents'

import type { Post } from '@/payload-types'

import { generateMeta } from '@/utilities/generateMeta'
import { getLocale } from '@/utilities/getLocale'
import type { AppLocale } from '@/providers/Locale/shared'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { InteractiveWordmark } from '@/components/InteractiveWordmark'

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

  const related = await getRelatedContentForPost({ post, locale })

  // Configure table of contents position:
  // 'left' - TOC on the left side
  // 'right' - TOC on the right side  
  // 'none' - No TOC, simple centered layout
  const tocPosition: TocPosition = 'left'

  return (
    <>
      <PageClient />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <PostServerHeroBridge post={post} />

      <PostArticle post={post} tocPosition={tocPosition} />

      <PostRelatedContent
        relatedProjects={related.relatedProjects}
        hasDirectProjectMatch={related.hasDirectProjectMatch}
        relatedPosts={related.relatedPosts}
        hasDirectPostMatch={related.hasDirectPostMatch}
      />

      <InteractiveWordmark />
    </>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const [locale, { slug = '' }] = await Promise.all([getLocale(), paramsPromise])
  const post = await queryPostBySlug({ slug, locale })

  return generateMeta({ doc: post })
}

async function fetchPublishedPostBySlug(slug: string, locale: AppLocale) {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1,
    locale,
    fallbackLocale: 'en',
    overrideAccess: false,
    pagination: false,
    depth: 2, // Ensure relationships are populated (heroImage, categories, etc.)
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
}

const queryPostBySlug = cache(async ({ slug, locale }: { slug: string; locale: AppLocale }) => {
  const { isEnabled: draft } = await draftMode()

  if (draft) {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'posts',
      draft: true,
      limit: 1,
      locale,
      fallbackLocale: 'en',
      overrideAccess: true,
      pagination: false,
      depth: 2,
      where: {
        slug: {
          equals: slug,
        },
      },
    })
    return result.docs?.[0] || null
  }

  const getCached = unstable_cache(
    async () => fetchPublishedPostBySlug(slug, locale),
    ['post-detail', slug, locale],
    {
      tags: ['posts', `post-${slug}`, 'posts-sitemap'],
      revalidate: 300,
    },
  )

  return getCached()
})
