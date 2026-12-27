import React, { ViewTransition } from 'react'
import { NeuDivider } from '@/components/ui/neu'
import { Skeleton } from '@/components/ui/skeleton'

export default function ProjectLoading() {
  return (
    <ViewTransition exit="vt-skeleton-exit" default="none">
      <article
        className="pb-16"
        role="status"
        aria-busy="true"
        aria-label="Loading project"
      >
      <span className="sr-only">Loading project...</span>

      {/* ProjectHero skeleton (matches default split layout) */}
      <div className="container pt-6 pb-4 md:pt-8">
        <div className="mx-auto flex max-w-[64rem] flex-col gap-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left column */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              {/* Back link */}
              <Skeleton className="h-4 w-24 rounded-full" />

              {/* Category chips */}
              <div className="flex flex-wrap gap-2">
                <div className="neu-chip px-3 py-1">
                  <Skeleton className="h-3 w-16 rounded-full" />
                </div>
                <div className="neu-chip px-3 py-1">
                  <Skeleton className="h-3 w-20 rounded-full" />
                </div>
              </div>

              {/* Title */}
              <Skeleton className="h-10 w-4/5 rounded-2xl md:h-12" />

              {/* Summary */}
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-full rounded-lg" />
                <Skeleton className="h-4 w-11/12 rounded-lg" />
                <Skeleton className="h-4 w-3/4 rounded-lg" />
              </div>

              {/* Inline meta */}
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-2.5 w-10 rounded-full" />
                  <Skeleton className="h-4 w-32 rounded-lg" />
                </div>
                <div className="hidden h-7 w-px bg-border/60 sm:block" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-2.5 w-14 rounded-full" />
                  <Skeleton className="h-4 w-20 rounded-lg" />
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3 pt-1">
                <div className="neu-raised rounded-full px-5 py-2.5">
                  <Skeleton className="h-4 w-20 rounded-full" />
                </div>
                <div className="neu-raised rounded-full px-5 py-2.5">
                  <Skeleton className="h-4 w-24 rounded-full" />
                </div>
              </div>
            </div>

            {/* Right column — cover frame */}
            <div className="lg:col-span-7">
              <div className="neu-raised rounded-[2rem] p-3">
                <div className="neu-inset relative aspect-[16/10] overflow-hidden rounded-[1.5rem] p-0">
                  <Skeleton className="h-full w-full rounded-[1.5rem]" />
                </div>
              </div>
            </div>
          </div>

          <NeuDivider />
        </div>
      </div>

      {/* ProjectArticle skeleton */}
      <div className="flex flex-col items-center gap-4 pt-6">
        <div className="container">
          <div className="mx-auto flex max-w-[64rem] flex-col gap-6 lg:grid lg:grid-cols-[1fr_260px] lg:gap-10">
            {/* Prose content */}
            <div className="flex flex-col gap-5 lg:col-start-1 lg:row-start-1">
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

              <div className="neu-raised mt-4 rounded-3xl p-4">
                <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
              </div>
            </div>

            {/* Desktop sidebar: TOC + Details */}
            <aside className="hidden self-start lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-4">
              {/* TOC card */}
              <div className="neu-raised flex flex-col gap-3 rounded-2xl p-5">
                <Skeleton className="h-3.5 w-24 rounded-full" />
                <NeuDivider />
                <div className="flex flex-col gap-2.5">
                  <Skeleton className="h-3.5 w-4/5 rounded-lg" />
                  <Skeleton className="h-3.5 w-3/5 rounded-lg" />
                  <Skeleton className="h-3.5 w-11/12 rounded-lg" />
                  <Skeleton className="h-3.5 w-2/3 rounded-lg" />
                </div>
              </div>

              {/* Details card */}
              <div className="neu-raised flex flex-col gap-3 rounded-2xl p-5">
                <Skeleton className="h-3.5 w-20 rounded-full" />
                <NeuDivider />
                <div className="flex flex-col gap-3">
                  {[0, 1, 2].map((row) => (
                    <div key={row} className="flex items-center justify-between gap-4">
                      <Skeleton className="h-3.5 w-20 rounded-lg" />
                      <Skeleton className="h-3.5 w-16 rounded-lg" />
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
      </article>
    </ViewTransition>
  )
}
