'use client'

import React, { useMemo, ViewTransition } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { getRemainingTransitionDelayMs } from '@/utilities/transitionPreviewStore'

type Props = {
  slug?: string | null
  delayMs: number
  duration?: number
  yOffset?: number
  className?: string
  exitClass?: string
  children: React.ReactNode
}

/**
 * Keeps secondary hero chrome and body/skeleton strictly invisible (`opacity: 0`)
 * until the shared-element Image + Title + Summary morph has fully finished,
 * synced against the click timestamp in `transitionPreviewStore`.
 *
 * - Survives mid-morph `loading.tsx` -> `page.tsx` swaps without revealing early
 *   or re-fading after the morph already completed.
 * - Renders immediately at full opacity on cold/direct URL visits and when
 *   `prefers-reduced-motion` is enabled.
 * - Preserves `nav-back` collapse-and-drop ViewTransition exits via `exitClass`.
 */
export const PostMorphReveal: React.FC<Props> = ({
  slug,
  delayMs,
  duration = 0.28,
  yOffset = 8,
  className,
  exitClass,
  children,
}) => {
  const reduce = useReducedMotion()
  const remainingMs = useMemo(() => getRemainingTransitionDelayMs(slug, delayMs), [slug, delayMs])

  const shouldAnimate = !reduce && remainingMs > 0

  const content = (
    <motion.div
      className={className}
      initial={shouldAnimate ? { opacity: 0, y: yOffset } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldAnimate
          ? {
              duration,
              delay: remainingMs / 1000,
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
