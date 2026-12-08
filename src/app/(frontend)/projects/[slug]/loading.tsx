import React from 'react'
import { NeuDivider } from '@/components/ui/neu'
import { Skeleton } from '@/components/ui/skeleton'

export default function ProjectLoading() {
  return (
    <article
      className="pt-16 pb-16"
      role="status"
      aria-busy="true"
      aria-label="Loading project"
    >
      <span className="sr-only">Loading project...</span>

      {/* ProjectHero skeleton */}
      <div className="container pt-20 pb-8">
        <div className="mx-auto flex max-w-[64rem] flex-col gap-8">
          {/* Category chips */}
          <div className="flex flex-wrap gap-2">
            <div className="neu-chip px-3 py-1">
              <Skeleton className="h-3.5 w-20 rounded-full" />
            </div>
            <div className="neu-chip px-3 py-1">
              <Skeleton className="h-3.5 w-24 rounded-full" />
            </div>
          </div>

          {/* Title */}
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-3/4 rounded-2xl md:h-14 lg:h-16" />
            <Skeleton className="h-10 w-1/2 rounded-2xl md:h-14 lg:h-16" />
          </div>

          {/* Meta row (Client, Completed, Role) */}
          <div className="flex flex-wrap gap-4">
            {[112, 136, 148].map((width, index) => (
              <div
                key={index}
                className="neu-raised flex flex-col gap-2 rounded-2xl px-5 py-3"
              >
                <Skeleton className="h-3 w-14 rounded-full" />
                <Skeleton className="h-4 rounded-lg" style={{ width }} />
              </div>
            ))}
          </div>

          {/* Tech stack chips */}
          <div className="flex flex-wrap gap-2">
            {[64, 80, 72, 92, 68].map((width, index) => (
              <div key={index} className="neu-chip px-3 py-1.5">
                <Skeleton className="h-3 rounded-full" style={{ width }} />
              </div>
            ))}
          </div>

          <NeuDivider />

          {/* Hero image in neumorphic frame */}
          <div className="neu-raised rounded-[2.5rem] p-4">
            <div className="neu-inset relative aspect-[16/9] overflow-hidden rounded-[2rem] p-0">
              <Skeleton className="h-full w-full rounded-[2rem]" />
            </div>
          </div>
        </div>
      </div>

      {/* ProjectArticle skeleton */}
      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="container">
          {/* Links bar */}
          <div className="mx-auto mb-10 flex max-w-[64rem] gap-4">
            <div className="neu-raised rounded-full px-5 py-2.5">
              <Skeleton className="h-4 w-20 rounded-full" />
            </div>
            <div className="neu-raised rounded-full px-5 py-2.5">
              <Skeleton className="h-4 w-24 rounded-full" />
            </div>
          </div>

          {/* Body + right sidebar */}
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
  )
}
