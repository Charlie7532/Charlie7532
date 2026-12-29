import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import { InteractiveWordmark } from '@/components/InteractiveWordmark'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { ViewTransition } from 'react'
import PageClient from './page.client'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function Page() {
  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 12,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      categories: true,
      heroImage: true,
      publishedAt: true,
      meta: true,
    },
  })

  return (
    <ViewTransition
      enter={{ 'nav-back': 'vt-archive-enter', default: 'none' }}
      exit={{ 'nav-forward': 'vt-archive-exit', default: 'none' }}
      default="none"
    >
      <div className="pt-24 pb-24">
        <PageClient />
        <div className="container mb-16">
          <div className="prose dark:prose-invert max-w-none">
            <h1>Posts</h1>
          </div>
        </div>

        <div className="container mb-8">
          <PageRange
            collection="posts"
            currentPage={posts.page}
            limit={12}
            totalDocs={posts.totalDocs}
          />
        </div>

        <CollectionArchive docs={posts.docs} />

        <div className="container">
          {posts.totalPages > 1 && posts.page && (
            <Pagination page={posts.page} totalPages={posts.totalPages} />
          )}
        </div>

        <InteractiveWordmark />
      </div>
    </ViewTransition>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: `Main 12 web Template Posts`,
  }
}
