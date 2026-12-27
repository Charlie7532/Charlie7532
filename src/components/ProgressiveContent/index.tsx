'use client'

import React, { useLayoutEffect, useRef, ViewTransition } from 'react'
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
      for (const el of items) {
        el.dataset.revealed = 'true'
      }
      return
    }

    let textIdx = 0
    let mediaIdx = 0

    for (const el of items) {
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

    const remaining = getRemainingTransitionDelayMs(slug, baseDelayMs)
    const gateMs = remaining > 0 ? remaining : 140

    let observer: IntersectionObserver | null = null

    const timer = window.setTimeout(() => {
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

      observer = new IntersectionObserver(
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
            observer?.unobserve(el)
          }
        },
        {
          rootMargin: '0px 0px -8% 0px',
          threshold: 0.05,
        },
      )

      for (const el of pendingBelowFold) {
        observer.observe(el)
      }
    }, gateMs)

    return () => {
      window.clearTimeout(timer)
      observer?.disconnect()
    }
  }, [slug, baseDelayMs])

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
