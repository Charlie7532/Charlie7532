'use client'

import React, { ViewTransition } from 'react'
import { NeuChip, NeuDivider } from '@/components/ui/neu'
import { Skeleton } from '@/components/ui/skeleton'
import { GRID_OFFSET, type ProjectArchiveItem } from '@/collections/Projects/domain/models/archive'
import { ArchiveScrollBridge } from '@/components/ArchiveScrollBridge'
import { ProjectsGrid } from '@/collections/Projects/interface/components/ProjectsGrid.client'
import { ProjectsHero } from '@/collections/Projects/interface/components/ProjectsHero.client'
import { useLocale } from '@/providers/Locale'
import { getArchiveProjectsCache } from '@/utilities/transitionPreviewStore'

export default function ProjectsLoading() {
  const { locale } = useLocale()
  const isEs = locale === 'es'
  const cachedProjects = getArchiveProjectsCache() as ProjectArchiveItem[] | null

  /* Instant cached archive on `← Projects` so the reverse morph targets the real card */
  if (cachedProjects && cachedProjects.length > 0) {
    const heroProjects = cachedProjects.slice(0, GRID_OFFSET)
    const gridItems = cachedProjects.slice(GRID_OFFSET)

    return (
      <ViewTransition
        enter={{ 'nav-back': 'vt-archive-enter', default: 'none' }}
        exit={{ 'nav-forward': 'vt-archive-exit', default: 'none' }}
        default="none"
      >
        <div className="pt-24 pb-24">
          <ArchiveScrollBridge kind="projects" items={cachedProjects} pathOverride="/projects" />
          <div className="container">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                {isEs ? 'Proyectos' : 'Projects'}
              </h1>
              <p className="mt-4 text-base text-muted md:text-lg">
                {isEs
                  ? 'Una colección de lo que he construido a lo largo de los años — desde trabajo para clientes hasta experimentos personales.'
                  : "A collection of things I've built over the years — from client work to personal experiments."}
              </p>
              <NeuDivider className="mx-auto mt-8 w-24" />
            </div>

            <ProjectsHero projects={heroProjects} />

            {gridItems.length > 0 && (
              <div className="mt-24">
                <div className="mb-12 flex items-center justify-center gap-4">
                  <NeuDivider className="w-16" />
                  <NeuChip mono>{isEs ? 'Más trabajo' : 'More work'}</NeuChip>
                  <NeuDivider className="w-16" />
                </div>
                <ProjectsGrid items={gridItems} />
              </div>
            )}
          </div>
        </div>
      </ViewTransition>
    )
  }

  return (
    <div
      className="pt-24 pb-24"
      role="status"
      aria-busy="true"
      aria-label="Loading projects"
    >
      <span className="sr-only">Loading projects...</span>

      <div className="container">
        <div className="mx-auto mb-16 flex max-w-2xl flex-col items-center text-center">
          <Skeleton className="h-9 w-44 rounded-2xl md:h-10" />
          <Skeleton className="mt-4 h-4 w-5/6 rounded-lg" />
          <Skeleton className="mt-2 h-4 w-2/3 rounded-lg" />
          <NeuDivider className="mx-auto mt-8 w-24" />
        </div>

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
