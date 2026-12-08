'use client'
import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'
import Link from 'next/link'
import React, { Fragment } from 'react'

import type { Post, Project } from '@/payload-types'

import { Media } from '@/components/Media'

export type CardPostData = Pick<Post, 'slug' | 'categories' | 'meta' | 'title'>
export type CardProjectData = Pick<Project, 'slug' | 'categories' | 'meta' | 'title' | 'summary'>
export type CardDoc = CardPostData | CardProjectData

export const Card: React.FC<{
  alignItems?: 'center'
  className?: string
  doc?: CardDoc
  relationTo?: 'posts' | 'projects'
  showCategories?: boolean
  title?: string
}> = (props) => {
  const { card, link } = useClickableCard({})
  const { className, doc, relationTo, showCategories, title: titleFromProps } = props

  const { slug, categories, meta, title } = doc || {}
  const summary = (doc as CardProjectData)?.summary
  const { description, image: metaImage } = meta || {}

  const hasCategories = categories && Array.isArray(categories) && categories.length > 0
  const titleToUse = titleFromProps || title
  const displayDescription = description?.replace(/\s/g, ' ') || summary
  const href = `/${relationTo}/${slug}`

  return (
    <article
      className={cn(
        'neu-raised group flex h-full flex-col overflow-hidden rounded-3xl p-4 hover:cursor-pointer',
        className,
      )}
      ref={card.ref}
    >
      <div className="neu-inset rounded-2xl p-2">
        <div className="relative w-full aspect-[16/9] overflow-hidden rounded-xl">
          {!metaImage && (
            <div className="flex h-full w-full items-center justify-center font-mono text-sm text-muted">
              No image
            </div>
          )}
          {metaImage && typeof metaImage !== 'string' && (
            <Media
              resource={metaImage}
              size="33vw"
              fill
              imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-xl border-2 border-[var(--neu-bg)]/85 shadow-[inset_2px_2px_4px_var(--neu-shadow),inset_-1.5px_-1.5px_3px_var(--neu-light)]"
          />
        </div>
      </div>
      <div className="p-4">
        {showCategories && hasCategories && (
          <div className="uppercase text-sm mb-4">
            {showCategories && hasCategories && (
              <div>
                {categories?.map((category, index) => {
                  if (typeof category === 'object') {
                    const { title: titleFromCategory } = category

                    const categoryTitle = titleFromCategory || 'Untitled category'

                    const isLast = index === categories.length - 1

                    return (
                      <Fragment key={index}>
                        {categoryTitle}
                        {!isLast && <Fragment>, &nbsp;</Fragment>}
                      </Fragment>
                    )
                  }

                  return null
                })}
              </div>
            )}
          </div>
        )}
        {titleToUse && (
          <div className="prose">
            <h3>
              <Link className="not-prose" href={href} ref={link.ref}>
                {titleToUse}
              </Link>
            </h3>
          </div>
        )}
        {displayDescription && <div className="mt-2"><p>{displayDescription}</p></div>}
      </div>
    </article>
  )
}
