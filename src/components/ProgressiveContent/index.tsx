'use client'

import React, { useLayoutEffect, useRef, ViewTransition } from 'react'
import { useLocale } from '@/providers/Locale'
import {
  applyAleatoryFallCssVars,
  createAleatoryFallParams,
} from '@/utilities/localeFallPhysics'
import {
  BODY_REVEAL_DELAY_MS,
  getRemainingTransitionDelayMs,
} from '@/utilities/transitionPreviewStore'
import { cn } from '@/utilities/ui'

type Props = {
  slug?: string | null
  baseDelayMs?: number
  className?: string
  exitClass?: string
  children: React.ReactNode
}

const HEADING_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6'])
const VISUAL_TAGS = new Set(['IMG', 'FIGURE', 'PICTURE', 'VIDEO', 'IFRAME'])
const BLOCK_CONTAINER_TAGS = new Set(['DIV', 'SECTION'])

/**
 * Reveals `.payload-richtext` direct children one section/paragraph/image at a
 * time with subtle alternating micro-rotation so the page feels like it builds
 * itself smoothly after the Hero header settles, and as the user scrolls down.
 *
 * Also reacts to locale switches: collapses direct children with aleatory
 * gravity-release + bounce while the new locale loads, then replays the same
 * organic staggered entrance for the translated content.
 *
 * All headings remain in the DOM immediately so `TableOfContents` can index them.
 */
export const ProgressiveContent: React.FC<Props> = ({
  slug,
  baseDelayMs = BODY_REVEAL_DELAY_MS,
  className,
  exitClass,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const timerRef = useRef<number | null>(null)
  const { transitionPhase, transitionId, enterId } = useLocale()

  const stopPendingReveal = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (observerRef.current) {
      observerRef.current.disconnect()
      observerRef.current = null
    }
  }

  // Effect 1: Handle locale exit fall and silent swapping curtain.
  // Kept separate from the reveal effect so settling 'entering' -> 'idle'
  // never tears down the below-the-fold IntersectionObserver.
  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root) return

    const richtext = root.querySelector<HTMLElement>('.payload-richtext')
    if (!richtext) return

    const items = Array.from(richtext.children).filter(
      (node): node is HTMLElement => node instanceof HTMLElement,
    )
    if (!items.length) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      delete root.dataset.localeExiting
      delete root.dataset.localeSwapping
      for (const el of items) {
        el.dataset.revealed = 'true'
      }
      return
    }

    if (transitionPhase === 'exiting') {
      stopPendingReveal()
      delete root.dataset.localeSwapping
      root.dataset.localeExiting = 'true'
      let visibleIndex = 0
      const viewportHeight = window.innerHeight

      for (const el of items) {
        const rect = el.getBoundingClientRect()
        const isNearViewport = rect.bottom > -120 && rect.top < viewportHeight + 120
        const params = createAleatoryFallParams(
          isNearViewport ? visibleIndex++ : 0,
          transitionId,
          17,
        )
        applyAleatoryFallCssVars(el, params)
      }
      return
    }

    if (transitionPhase === 'swapping') {
      stopPendingReveal()
      delete root.dataset.localeExiting
      root.dataset.localeSwapping = 'true'
      for (const el of items) {
        delete el.dataset.revealed
      }
    }
  }, [transitionPhase, transitionId])

  // Effect 2: Initial-load reveal & locale re-entry reveal.
  // Only re-runs when the document (`slug`), delay, or committed locale (`enterId`) changes,
  // so the IntersectionObserver stays alive as the user continues scrolling.
  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root) return

    const richtext = root.querySelector<HTMLElement>('.payload-richtext')
    if (!richtext) return

    const items = Array.from(richtext.children).filter(
      (node): node is HTMLElement => node instanceof HTMLElement,
    )
    if (!items.length) return

    stopPendingReveal()

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      delete root.dataset.localeExiting
      delete root.dataset.localeSwapping
      for (const el of items) {
        el.dataset.revealed = 'true'
      }
      return
    }

    const isLocaleReEntry = enterId > 0

    // Assign first-load reveal kinds BEFORE lifting the swapping curtain so every
    // child starts cleanly in its initial-load pose (never reversing from the fall).
    let textIdx = 0
    let mediaIdx = 0

    for (const el of items) {
      if (isLocaleReEntry) {
        delete el.dataset.revealed
      }
      const tag = el.tagName
      if (HEADING_TAGS.has(tag)) {
        el.dataset.revealKind = 'heading'
      } else if (
        VISUAL_TAGS.has(tag) ||
        BLOCK_CONTAINER_TAGS.has(tag) ||
        el.querySelector('img, video, iframe, picture') !== null
      ) {
        el.dataset.revealKind = mediaIdx % 2 === 0 ? 'media-odd' : 'media-even'
        mediaIdx++
      } else {
        el.dataset.revealKind = textIdx % 2 === 0 ? 'text-odd' : 'text-even'
        textIdx++
      }
    }

    delete root.dataset.localeExiting
    delete root.dataset.localeSwapping
    // Force style flush so initial-load transforms are committed before the reveal timer fires
    void richtext.offsetHeight

    const remaining = isLocaleReEntry
      ? 0
      : getRemainingTransitionDelayMs(slug, baseDelayMs)
    const gateMs = remaining > 0 ? remaining : isLocaleReEntry ? 180 : 140

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      const viewportLimit = window.innerHeight * 0.96
      const pendingBelowFold: HTMLElement[] = []
      let visibleIdx = 0

      for (const el of items) {
        const rect = el.getBoundingClientRect()
        if (rect.top < viewportLimit) {
          if (rect.bottom < 0) {
            el.style.setProperty('--reveal-delay', '0ms')
          } else {
            const delay = Math.min(visibleIdx * 115, 575)
            el.style.setProperty('--reveal-delay', `${delay}ms`)
            visibleIdx++
          }
          el.dataset.revealed = 'true'
        } else {
          pendingBelowFold.push(el)
        }
      }

      if (!pendingBelowFold.length) return

      const observer = new IntersectionObserver(
        (entries) => {
          const toReveal = entries
            .filter((entry) => entry.isIntersecting || entry.boundingClientRect.top < 0)
            .map((entry) => entry.target as HTMLElement)
            .sort((a, b) => {
              const pos = a.compareDocumentPosition(b)
              return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
            })

          let batchIdx = 0
          for (const el of toReveal) {
            const isAbove = el.getBoundingClientRect().top < 0
            if (isAbove) {
              el.style.setProperty('--reveal-delay', '0ms')
            } else {
              const delay = Math.min(batchIdx * 95, 380)
              el.style.setProperty('--reveal-delay', `${delay}ms`)
              batchIdx++
            }
            el.dataset.revealed = 'true'
            observer.unobserve(el)
          }
        },
        {
          rootMargin: '0px 0px -8% 0px',
          threshold: 0.05,
        },
      )

      observerRef.current = observer
      for (const el of pendingBelowFold) {
        observer.observe(el)
      }
    }, gateMs)

    return () => {
      stopPendingReveal()
    }
  }, [slug, baseDelayMs, enterId])

  const content = (
    <div ref={containerRef} className={cn('progressive-content-root', className)}>
      {children}
    </div>
  )

  if (exitClass) {
    return (
      <ViewTransition exit={{ 'nav-back': exitClass, default: 'none' }} default="none">
        {content}
      </ViewTransition>
    )
  }

  return content
}
