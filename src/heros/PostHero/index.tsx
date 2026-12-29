'use client'

import { formatDateTime } from '@/utilities/formatDateTime'
import React, { ViewTransition } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { PostMorphReveal } from '@/components/PostMorphReveal'
import { formatAuthors } from '@/utilities/formatAuthors'
import {
  getArchiveOrigin,
  HERO_SECONDARY_DELAY_MS,
  HERO_STATS_DELAY_MS,
  markArchiveReturnPending,
} from '@/utilities/transitionPreviewStore'
import {
  getPostHeroTransitionName,
  getPostTitleTransitionName,
  HERO_IMAGE_SHARE,
  HERO_TEXT_SHARE,
} from '@/utilities/viewTransitions'
import { cn } from '@/utilities/ui'

const SecondaryReveal: React.FC<{
  slug?: string | null
  delayMs?: number
  yOffset?: number
  duration?: number
  localeAnimate?: boolean
  localeFallIndex?: number
  localeEnterDelayMs?: number
  children: React.ReactNode
}> = ({
  slug,
  delayMs = HERO_SECONDARY_DELAY_MS,
  yOffset = 8,
  duration = 0.34,
  localeAnimate = true,
  localeFallIndex,
  localeEnterDelayMs,
  children,
}) => (
  <PostMorphReveal
    slug={slug}
    delayMs={delayMs}
    duration={duration}
    yOffset={yOffset}
    exitClass="vt-hero-secondary-out"
    localeAnimate={localeAnimate}
    localeFallIndex={localeFallIndex}
    localeEnterDelayMs={localeEnterDelayMs}
  >
    {children}
  </PostMorphReveal>
)

export const PostHero: React.FC<{
  post: Post
}> = ({ post }) => {
  const { categories, heroImage, populatedAuthors, publishedAt, slug, title } = post

  const hasAuthors =
    populatedAuthors && populatedAuthors.length > 0 && formatAuthors(populatedAuthors) !== ''

  const hasHeroImage = heroImage && typeof heroImage !== 'string'
  const transitionName = getPostHeroTransitionName(slug)
  const titleTransitionName = getPostTitleTransitionName(slug)
  const origin = getArchiveOrigin('posts')
  const backHref = origin?.path ?? '/blogs'

  const categoryElements =
    categories && categories.length > 0 ? (
      <div className="uppercase text-sm w-fit">
        {categories.map((category, index) => {
          if (typeof category === 'object' && category !== null) {
            const { title: categoryTitle } = category
            const titleToUse = categoryTitle || 'Untitled category'
            const isLast = index === categories.length - 1

            return (
              <React.Fragment key={index}>
                {titleToUse}
                {!isLast && <React.Fragment>, &nbsp;</React.Fragment>}
              </React.Fragment>
            )
          }
          return null
        })}
      </div>
    ) : null

  const heroImageBlock = hasHeroImage ? (
    <div className="absolute inset-0 select-none">
      <Media fill priority size="100vw" imgClassName="object-cover" resource={heroImage} />
    </div>
  ) : null

  return (
    <div
      className={cn(
        'relative flex items-end overflow-hidden',
        hasHeroImage ? 'min-h-[72vh] md:min-h-[78vh] -mt-[5.75rem] pt-[7rem]' : 'pt-8 pb-4',
      )}
    >
      {hasHeroImage &&
        (transitionName ? (
          <ViewTransition name={transitionName} share={HERO_IMAGE_SHARE} default="none">
            {heroImageBlock}
          </ViewTransition>
        ) : (
          heroImageBlock
        ))}

      {hasHeroImage && (
        <>
          <SecondaryReveal slug={slug} yOffset={0} duration={0.32} localeAnimate={false}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-32 bg-gradient-to-b from-black/55 to-transparent"
            />
          </SecondaryReveal>
          <SecondaryReveal slug={slug} yOffset={0} duration={0.32} localeAnimate={false}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/92 via-black/45 to-transparent"
            />
          </SecondaryReveal>
        </>
      )}

      <div
        className={`container z-10 relative lg:grid lg:grid-cols-[1fr_48rem_1fr] pb-8 md:pb-10 ${
          hasHeroImage ? 'text-white' : ''
        }`}
      >
        <div className="col-start-1 col-span-1 md:col-start-2 md:col-span-2">
          <SecondaryReveal slug={slug} localeFallIndex={0} localeEnterDelayMs={0}>
            <div className="mb-5 flex flex-col gap-4">
              <Link
                href={backHref}
                scroll={!origin}
                prefetch={true}
                transitionTypes={['nav-back']}
                onClick={() => markArchiveReturnPending('posts')}
                className={cn(
                  'inline-flex w-fit items-center gap-1.5 text-sm font-medium transition-colors',
                  hasHeroImage
                    ? 'text-white/80 hover:text-white'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Blog</span>
              </Link>
              {categoryElements}
            </div>
          </SecondaryReveal>

          <PostMorphReveal
            slug={slug}
            delayMs={0}
            yOffset={16}
            duration={0.4}
            localeOnly
            localeFallIndex={1}
            localeEnterDelayMs={50}
          >
            {titleTransitionName ? (
              <ViewTransition name={titleTransitionName} share={HERO_TEXT_SHARE} default="none">
                <h1 className="mb-6 w-fit text-3xl md:text-5xl lg:text-6xl">{title}</h1>
              </ViewTransition>
            ) : (
              <h1 className="mb-6 w-fit text-3xl md:text-5xl lg:text-6xl">{title}</h1>
            )}
          </PostMorphReveal>

          {(hasAuthors || publishedAt) && (
            <SecondaryReveal
              slug={slug}
              delayMs={HERO_STATS_DELAY_MS}
              duration={0.36}
              localeFallIndex={2}
              localeEnterDelayMs={115}
            >
              <div className="flex flex-col md:flex-row gap-4 md:gap-16">
                {hasAuthors && (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <p className="text-sm">Author</p>
                      <p>{formatAuthors(populatedAuthors)}</p>
                    </div>
                  </div>
                )}
                {publishedAt && (
                  <div className="flex flex-col gap-1">
                    <p className="text-sm">Date Published</p>
                    <time dateTime={publishedAt}>{formatDateTime(publishedAt)}</time>
                  </div>
                )}
              </div>
            </SecondaryReveal>
          )}
        </div>
      </div>
    </div>
  )
}
