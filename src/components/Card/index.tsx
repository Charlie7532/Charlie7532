'use client'
import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { Fragment, useCallback, useEffect, ViewTransition } from 'react'

import type { Post, Project } from '@/payload-types'

import { Media } from '@/components/Media'
import {
  getPostHeroTransitionName,
  getPostTitleTransitionName,
  getProjectHeroTransitionName,
  getProjectTitleTransitionName,
  HERO_IMAGE_SHARE,
  HERO_TEXT_SHARE,
} from '@/utilities/viewTransitions'
import {
  markForwardTransitionStart,
  saveArchiveOrigin,
  setActiveTransitionSlug,
  setPostTransitionPreview,
  setProjectTransitionPreview,
} from '@/utilities/transitionPreviewStore'
import { useActiveTransitionSlug } from '@/utilities/useActiveTransitionSlug'

export type CardPostData = Pick<Post, 'slug' | 'categories' | 'meta' | 'title'> & {
  heroImage?: Post['heroImage']
  publishedAt?: Post['publishedAt']
}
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
  const pathname = usePathname()
  const { className, doc, relationTo, showCategories, title: titleFromProps } = props

  const { slug, categories, meta, title } = doc || {}
  const activeSlug = useActiveTransitionSlug()
  const isActive = Boolean(slug && activeSlug === slug)
  const summary = (doc as CardProjectData)?.summary
  const { description, image: metaImage } = meta || {}

  const hasCategories = categories && Array.isArray(categories) && categories.length > 0
  const titleToUse = titleFromProps || title
  const displayDescription = description?.replace(/\s/g, ' ') || summary
  const href = `/${relationTo}/${slug}`
  const cardPost = doc as CardPostData | undefined
  const storePreview = useCallback(() => {
    if (!doc?.slug) return
    if (relationTo === 'posts') {
      setPostTransitionPreview({
        slug: doc.slug,
        title: titleToUse,
        categories: doc.categories,
        meta: doc.meta,
        heroImage: cardPost?.heroImage ?? doc.meta?.image ?? null,
        publishedAt: cardPost?.publishedAt ?? null,
      })
    } else if (relationTo === 'projects') {
      setProjectTransitionPreview({
        ...doc,
        heroImage: (doc as any).heroImage ?? doc.meta?.image ?? null,
      })
    }
  }, [doc, relationTo, titleToUse, cardPost?.heroImage, cardPost?.publishedAt])

  useEffect(() => {
    storePreview()
  }, [storePreview])

  const activateCard = () => {
    if (doc?.slug) {
      setActiveTransitionSlug(doc.slug)
    }
  }

  const handlePointerDown = () => {
    activateCard()
    storePreview()
    if (doc?.slug && (relationTo === 'posts' || relationTo === 'projects')) {
      saveArchiveOrigin(relationTo, pathname, doc.slug)
    }
  }

  const handleClick = () => {
    handlePointerDown()
    if (doc?.slug) {
      markForwardTransitionStart(doc.slug)
    }
  }

  const transitionName = isActive
    ? relationTo === 'posts'
      ? getPostHeroTransitionName(slug)
      : relationTo === 'projects'
        ? getProjectHeroTransitionName(slug)
        : undefined
    : undefined
  const titleTransitionName = isActive
    ? relationTo === 'posts'
      ? getPostTitleTransitionName(slug)
      : relationTo === 'projects'
        ? getProjectTitleTransitionName(slug)
        : undefined
    : undefined

  const coverFrame = (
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
  )

  return (
    <article
      className={cn(
        'neu-raised group flex h-full flex-col overflow-hidden rounded-3xl p-4 hover:cursor-pointer',
        className,
      )}
      ref={card.ref}
      onMouseEnter={activateCard}
      onFocus={activateCard}
      onPointerDown={handlePointerDown}
    >
      <div className="neu-inset rounded-2xl p-2">
        {transitionName ? (
          <ViewTransition name={transitionName} share={HERO_IMAGE_SHARE} default="none">
            {coverFrame}
          </ViewTransition>
        ) : (
          coverFrame
        )}
      </div>
      <div className="p-4">
        {showCategories && hasCategories && (
          <div className="uppercase text-sm mb-4 w-fit">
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
          </div>
        )}
        {titleToUse && (
          <div className="prose">
            {titleTransitionName ? (
              <ViewTransition name={titleTransitionName} share={HERO_TEXT_SHARE} default="none">
                <h3 className="w-fit">
                  <Link
                    className="not-prose"
                    href={href}
                    prefetch={true}
                    ref={link.ref}
                    transitionTypes={['nav-forward']}
                    onPointerDown={handlePointerDown}
                    onClick={handleClick}
                  >
                    {titleToUse}
                  </Link>
                </h3>
              </ViewTransition>
            ) : (
              <h3 className="w-fit">
                <Link
                  className="not-prose"
                  href={href}
                  prefetch={true}
                  ref={link.ref}
                  transitionTypes={['nav-forward']}
                  onPointerDown={handlePointerDown}
                  onClick={handleClick}
                >
                  {titleToUse}
                </Link>
              </h3>
            )}
          </div>
        )}
        {displayDescription && <div className="mt-2"><p>{displayDescription}</p></div>}
      </div>
    </article>
  )
}
