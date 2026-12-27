'use client'

import { useEffect, useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import {
  clearPendingArchiveReturn,
  getActiveTransitionSlug,
  getPendingArchiveReturnScroll,
  getPendingArchiveReturnSlug,
  markArchiveRouteVisited,
  setActiveTransitionSlug,
  setArchiveDocsCache,
  type ArchiveKind,
} from '@/utilities/transitionPreviewStore'

type Props = {
  kind: ArchiveKind
  items?: any[]
  pathOverride?: string
}

/**
 * Unified client bridge for every page that renders an archive (`/`,
 * `/projects`, `/posts`, `/blogs`, or any CMS Page using `ArchiveBlock`):
 * - Proactively seeds every visible card's hero preview & caches exact order.
 * - Marks the archive route visited after first mount so returning skips
 *   `<Reveal>`'s `y: +32` / `opacity: 0` re-entry animation.
 * - Restores `window.scrollY` synchronously before paint when returning via an
 *   in-page Back button so reverse ViewTransitions collapse straight into the
 *   exact scrolled card.
 */
export const ArchiveScrollBridge: React.FC<Props> = ({ kind, items, pathOverride }) => {
  const pathname = usePathname()
  const routeKey = pathOverride ?? pathname

  if (typeof window !== 'undefined' && routeKey && items && items.length > 0) {
    setArchiveDocsCache(routeKey, kind, items)
  }

  useEffect(() => {
    if (!routeKey) return
    if (items && items.length > 0) {
      setArchiveDocsCache(routeKey, kind, items)
    }
    markArchiveRouteVisited(routeKey)
  }, [kind, items, routeKey])

  useLayoutEffect(() => {
    if (!routeKey) return
    const savedY = getPendingArchiveReturnScroll(routeKey)
    if (savedY === null) return

    const returningSlug = getPendingArchiveReturnSlug(routeKey)
    window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior })

    const cancelReturnScroll = () => {
      clearPendingArchiveReturn(routeKey)
    }

    window.addEventListener('wheel', cancelReturnScroll, { passive: true, once: true })
    window.addEventListener('touchmove', cancelReturnScroll, { passive: true, once: true })

    const timer = window.setTimeout(() => {
      clearPendingArchiveReturn(routeKey)
      if (returningSlug && getActiveTransitionSlug() === returningSlug) {
        setActiveTransitionSlug(null)
      }
    }, 700)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('wheel', cancelReturnScroll)
      window.removeEventListener('touchmove', cancelReturnScroll)
    }
  }, [routeKey])

  return null
}
