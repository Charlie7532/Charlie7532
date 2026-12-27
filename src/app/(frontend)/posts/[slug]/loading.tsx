'use client'

import React, { ViewTransition } from 'react'
import { useParams } from 'next/navigation'
import { NeuDivider } from '@/components/ui/neu'
import { Skeleton } from '@/components/ui/skeleton'
import { PostHero } from '@/heros/PostHero'
import { PostMorphReveal } from '@/components/PostMorphReveal'
import {
  BODY_REVEAL_DELAY_MS,
  getPostTransitionPreview,
} from '@/utilities/transitionPreviewStore'

export default function PostLoading() {
  const params = useParams<{ slug?: string }>()
  const preview = getPostTransitionPreview(params?.slug)

  return (
    <article
      className="pb-16"
      role="status"
      aria-busy="true"
      aria-label="Loading blog post"
    >
      <span className="sr-only">Loading blog post...</span>

      {preview ? (
        /* Instant morphing hero using the clicked card's data — stays rock-solid while body streams */
        <PostHero post={preview} />
      ) : (
        /* Full hero skeleton for cold refreshes / direct URL visits */
        <>
          <div className="relative flex items-end pt-8 pb-4">
            <div className="container relative z-10 pb-8 lg:grid lg:grid-cols-[1fr_48rem_1fr]">
              <div className="col-span-1 col-start-1 md:col-span-2 md:col-start-2">
                <Skeleton className="mb-5 h-4 w-16 rounded-full" />
                <div className="mb-6 flex gap-2">
                  <Skeleton className="h-4 w-24 rounded-full" />
                  <Skeleton className="h-4 w-20 rounded-full" />
                </div>
                <div className="mb-6 flex flex-col gap-3">
                  <Skeleton className="h-10 w-5/6 rounded-2xl md:h-14 lg:h-16" />
                  <Skeleton className="h-10 w-2/3 rounded-2xl md:h-14 lg:h-16" />
                </div>
                <div className="flex flex-col gap-4 md:flex-row md:gap-16">
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-3.5 w-14 rounded-full" />
                    <Skeleton className="h-4 w-28 rounded-lg" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-3.5 w-24 rounded-full" />
                    <Skeleton className="h-4 w-32 rounded-lg" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="container pb-4">
            <div className="neu-raised mx-auto max-w-[64rem] rounded-[2.5rem] p-4">
              <div className="neu-inset relative aspect-[16/9] overflow-hidden rounded-[2rem]">
                <Skeleton className="h-full w-full rounded-[2rem]" />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Body skeleton — stays hidden until primary hero elements settle */}
      <ViewTransition exit="vt-skeleton-exit" default="none">
        <PostMorphReveal
          slug={preview?.slug}
          delayMs={BODY_REVEAL_DELAY_MS}
          duration={0.3}
          yOffset={12}
        >
        <div className="flex flex-col items-center gap-4 pt-8">
          <div className="container">
            <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-8 xl:gap-12">
              <aside className="hidden lg:order-1 lg:block">
                <div className="neu-raised flex flex-col gap-3 rounded-2xl p-5">
                  <Skeleton className="h-3.5 w-28 rounded-full" />
                  <NeuDivider />
                  <div className="flex flex-col gap-2.5">
                    <Skeleton className="h-3.5 w-4/5 rounded-lg" />
                    <Skeleton className="h-3.5 w-3/4 rounded-lg" />
                    <Skeleton className="h-3.5 w-11/12 rounded-lg" />
                    <Skeleton className="h-3.5 w-2/3 rounded-lg" />
                    <Skeleton className="h-3.5 w-3/5 rounded-lg" />
                  </div>
                </div>
              </aside>

              <div className="mx-auto flex w-full max-w-[48rem] flex-col gap-5 lg:order-2 lg:mx-0">
                <Skeleton className="h-8 w-2/5 rounded-xl" />
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-4 w-full rounded-lg" />
                  <Skeleton className="h-4 w-11/12 rounded-lg" />
                  <Skeleton className="h-4 w-full rounded-lg" />
                  <Skeleton className="h-4 w-4/5 rounded-lg" />
                </div>

                <Skeleton className="mt-4 h-7 w-1/3 rounded-xl" />
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-4 w-full rounded-lg" />
                  <Skeleton className="h-4 w-10/12 rounded-lg" />
                  <Skeleton className="h-4 w-11/12 rounded-lg" />
                  <Skeleton className="h-4 w-3/4 rounded-lg" />
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <Skeleton className="h-4 w-full rounded-lg" />
                  <Skeleton className="h-4 w-9/12 rounded-lg" />
                  <Skeleton className="h-4 w-5/6 rounded-lg" />
                </div>
              </div>
            </div>
          </div>
        </div>
        </PostMorphReveal>
      </ViewTransition>
    </article>
  )
}
