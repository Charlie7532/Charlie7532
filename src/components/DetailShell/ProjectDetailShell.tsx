'use client'

import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import { ProjectHero } from '@/heros/ProjectHero'
import { useLocale } from '@/providers/Locale'
import type { AppLocale } from '@/providers/Locale/shared'
import { getProjectTransitionPreview } from '@/utilities/transitionPreviewStore'

type ProjectDetailShellContextValue = {
  hasShellHero: boolean
  hydrateProject: (project: any) => void
}

const ProjectDetailShellContext = createContext<ProjectDetailShellContextValue>({
  hasShellHero: false,
  hydrateProject: () => {},
})

export const useProjectDetailShell = (): ProjectDetailShellContextValue =>
  useContext(ProjectDetailShellContext)

const ProjectDetailShellInner: React.FC<{
  slug?: string
  children: React.ReactNode
}> = ({ slug, children }) => {
  const { locale } = useLocale()
  const [heroProject, setHeroProject] = useState<any | null>(() =>
    getProjectTransitionPreview(slug),
  )

  const hasShellHero = Boolean(heroProject)

  const hydrateProject = useCallback((fullProject: any) => {
    setHeroProject((prev: any) => (prev ? { ...prev, ...fullProject } : prev))
  }, [])

  const contextValue = useMemo(
    () => ({ hasShellHero, hydrateProject }),
    [hasShellHero, hydrateProject],
  )

  useLayoutEffect(() => {
    if (typeof window !== 'undefined' && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [slug])

  return (
    <ProjectDetailShellContext.Provider value={contextValue}>
      <article className="pb-16">
        {heroProject && <ProjectHero project={heroProject} locale={locale} />}
        {children}
      </article>
    </ProjectDetailShellContext.Provider>
  )
}

/**
 * Persistent hero shell mounted by `projects/[slug]/layout.tsx`.
 * Keeps the preloaded `<ProjectHero>` mounted across `loading.tsx` -> `page.tsx`
 * so the forward shared-element ViewTransition never gets aborted or unmounted mid-flight.
 */
export const ProjectDetailShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const params = useParams<{ slug?: string }>()
  const slug = params?.slug

  return (
    <ProjectDetailShellInner key={slug ?? '__none__'} slug={slug}>
      {children}
    </ProjectDetailShellInner>
  )
}

/**
 * Server-page bridge: hydrates the already-mounted shell hero in place when arriving
 * from an archive, or renders `<ProjectHero>` directly on SSR / cold URL visits.
 */
export const ProjectServerHeroBridge: React.FC<{
  project: any
  locale?: AppLocale
}> = ({ project, locale }) => {
  const { hasShellHero, hydrateProject } = useProjectDetailShell()

  useEffect(() => {
    if (hasShellHero) {
      hydrateProject(project)
    }
  }, [hasShellHero, hydrateProject, project])

  if (hasShellHero) return null

  return <ProjectHero project={project} locale={locale} />
}
