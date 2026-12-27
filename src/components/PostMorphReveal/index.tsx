'use client'

import React, { useMemo, ViewTransition } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { getRemainingTransitionDelayMs } from '@/utilities/transitionPreviewStore'

type Props = {
  slug?: string | null
  delayMs: number
  coldDelayMs?: number
  duration?: number
  xOffset?: number
  yOffset?: number
  rotate?: number
  scale?: number
  className?: string
  exitClass?: string
  children: React.ReactNode
}

/**
 * Keeps secondary hero chrome, body, and sidebar cards strictly hidden until
 * the shared-element morph and preceding beats finish, synced against the click
 * timestamp in `transitionPreviewStore`.
 *
 * - Survives mid-morph `loading.tsx` -> `page.tsx` swaps without revealing early
 *   or re-fading after a beat already completed.
 * - Optional `coldDelayMs` lets sections gently float in on direct URL visits.
 * - Preserves `nav-back` collapse-and-drop ViewTransition exits via `exitClass`.
 */
export const PostMorphReveal: React.FC<Props> = ({
  slug,
  delayMs,
  coldDelayMs = 0,
  duration = 0.28,
  xOffset = 0,
  yOffset = 8,
  rotate = 0,
  scale = 1,
  className,
  exitClass,
  children,
}) => {
  const reduce = useReducedMotion()
  const effectiveDelayMs = useMemo(() => {
    const remainingMs = getRemainingTransitionDelayMs(slug, delayMs)
    if (remainingMs > 0) return remainingMs
    return coldDelayMs > 0 ? coldDelayMs : 0
  }, [slug, delayMs, coldDelayMs])

  const shouldAnimate = !reduce && effectiveDelayMs > 0

  const content = (
    <motion.div
      className={className}
      initial={shouldAnimate ? { opacity: 0, x: xOffset, y: yOffset, rotate, scale } : false}
      animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
      transition={
        shouldAnimate
          ? {
              duration,
              delay: effectiveDelayMs / 1000,
              ease: [0.22, 1, 0.36, 1],
            }
          : { duration: 0 }
      }
    >
      {children}
    </motion.div>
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
