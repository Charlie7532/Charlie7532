import React from 'react'
import { NeuDivider } from '@/components/ui/neu'
import { Skeleton } from '@/components/ui/skeleton'

export default function ProjectsLoading() {
  return (
    <div
      className="pt-24 pb-24"
      role="status"
      aria-busy="true"
      aria-label="Loading projects"
    >
      <span className="sr-only">Loading projects...</span>

      <div className="container">
        {/* Heading skeleton */}
        <div className="mx-auto mb-16 flex max-w-2xl flex-col items-center text-center">
          <Skeleton className="h-9 w-44 rounded-2xl md:h-10" />
          <Skeleton className="mt-4 h-4 w-5/6 rounded-lg" />
          <Skeleton className="mt-2 h-4 w-2/3 rounded-lg" />
          <NeuDivider className="mx-auto mt-8 w-24" />
        </div>

        {/* Hero row (2 projects side-by-side) */}
        <ul className="grid gap-8 md:grid-cols-2">
          {[0, 1].map((index) => (
            <li key={index} className="h-full">
              <div className="neu-raised flex h-full flex-col overflow-hidden rounded-3xl p-4">
                <div className="neu-inset relative aspect-[16/10] overflow-hidden rounded-2xl">
                  <Skeleton className="h-full w-full rounded-2xl" />
                </div>
                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <Skeleton className="mb-2 h-3 w-24 rounded-full" />
                  <Skeleton className="h-7 w-2/3 rounded-xl md:h-8" />
                  <div className="mt-3 flex flex-col gap-2">
                    <Skeleton className="h-3.5 w-full rounded-lg" />
                    <Skeleton className="h-3.5 w-5/6 rounded-lg" />
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 pt-1">
                    {[56, 72, 64, 80].map((width, chipIdx) => (
                      <div key={chipIdx} className="neu-chip px-3 py-1.5">
                        <Skeleton className="h-2.5 rounded-full" style={{ width }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Grid section */}
        <div className="mt-24">
          <div className="mb-12 flex items-center justify-center gap-4">
            <NeuDivider className="w-16" />
            <div className="neu-chip px-4 py-1.5">
              <Skeleton className="h-3 w-20 rounded-full" />
            </div>
            <NeuDivider className="w-16" />
          </div>

          <ul className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <li key={index} className="h-full">
                <div className="neu-raised flex h-full flex-col overflow-hidden rounded-3xl p-4">
                  <div className="neu-inset relative aspect-[16/10] overflow-hidden rounded-2xl">
                    <Skeleton className="h-full w-full rounded-2xl" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <Skeleton className="mb-2 h-3 w-20 rounded-full" />
                    <Skeleton className="h-5 w-3/4 rounded-lg" />
                    <div className="mt-2 flex flex-col gap-2">
                      <Skeleton className="h-3.5 w-full rounded-lg" />
                      <Skeleton className="h-3.5 w-4/5 rounded-lg" />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
