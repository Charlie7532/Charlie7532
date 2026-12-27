'use client'

import { useEffect, useLayoutEffect } from 'react'
import type { ProjectArchiveItem } from '../../domain/models/archive'
import {
  clearPendingProjectsReturn,
  getPendingProjectsReturnScroll,
  setArchiveProjectsCache,
} from '@/utilities/transitionPreviewStore'

type Props = {
  projects: ProjectArchiveItem[]
}

/**
 * Invisible client bridge mounted at the top of the Projects archive:
 * - Proactively seeds every visible project's hero preview into memory so no
 *   project opened from the archive ever flashes a hero skeleton.
 * - Caches the ordered archive list for instant reverse morphs inside
 *   `projects/loading.tsx`.
 * - Restores the saved scroll position synchronously before paint when the user
 *   returns via `← Projects`, keeping the clicked card in view for collapse.
 */
export const ProjectsArchiveBridge: React.FC<Props> = ({ projects }) => {
  if (typeof window !== 'undefined' && projects.length > 0) {
    setArchiveProjectsCache(projects)
  }

  useEffect(() => {
    if (projects.length > 0) {
      setArchiveProjectsCache(projects)
    }
  }, [projects])

  useLayoutEffect(() => {
    const savedY = getPendingProjectsReturnScroll()
    if (savedY === null) return

    window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior })

    const timer = window.setTimeout(() => {
      clearPendingProjectsReturn()
    }, 700)

    return () => window.clearTimeout(timer)
  }, [])

  return null
}
