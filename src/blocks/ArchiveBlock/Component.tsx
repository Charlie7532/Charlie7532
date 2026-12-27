import type { Post, Project, ArchiveBlock as ArchiveBlockProps } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import React from 'react'
import RichText from '@/components/RichText'

import { CollectionArchive } from '@/components/CollectionArchive'

type ArchiveDoc = Post | Project

export const ArchiveBlock: React.FC<
  ArchiveBlockProps & {
    id?: string
  }
> = async (props) => {
  const { id, categories, introContent, limit: limitFromProps, populateBy, selectedDocs, relationTo } = props

  const limit = limitFromProps || 3
  const collection = (relationTo as string) === 'projects' ? 'projects' : 'posts'

  let docs: ArchiveDoc[] = []

  if (populateBy === 'collection') {
    const flattenedCategories = (categories ?? [])
      .map((category) => (typeof category === 'object' ? category.id : category))
      .filter((val): val is number => typeof val === 'number')
      .sort((a, b) => a - b)

    const categoryKey = flattenedCategories.join(',') || 'all'

    const getCachedDocs = unstable_cache(
      async () => {
        const payload = await getPayload({ config: configPromise })
        const fetched = await payload.find({
          collection,
          depth: 1,
          limit,
          ...(flattenedCategories.length > 0
            ? { where: { categories: { in: flattenedCategories } } }
            : {}),
        })
        return fetched.docs as ArchiveDoc[]
      },
      ['archive-block', collection, String(limit), categoryKey],
      {
        tags: [collection, 'pages'],
        revalidate: 300,
      },
    )

    docs = await getCachedDocs()
  } else {
    if (selectedDocs?.length) {
      docs = selectedDocs.map((item) => {
        if (typeof item.value === 'object') return item.value
      }) as ArchiveDoc[]
    }
  }

  return (
    <div className="my-16" id={`block-${id}`}>
      {introContent && (
        <div className="container mb-16">
          <RichText className="ms-0 max-w-[48rem]" data={introContent} enableGutter={false} />
        </div>
      )}
      <CollectionArchive docs={docs} relationTo={collection} />
    </div>
  )
}
