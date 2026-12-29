'use client'

import React, { useId, useMemo, ViewTransition } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useLocale } from '@/providers/Locale'
import { createAleatoryFallParams } from '@/utilities/localeFallPhysics'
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
  /** Set to false for non-localized chrome (e.g. hero gradient scrims or dividers) */
  localeAnimate?: boolean
  /** Skip initial load animation and only animate on locale switches (e.g. shared-element hero titles) */
  localeOnly?: boolean
  /** Optional index to differentiate neighboring elements' aleatory fall direction */
  localeFallIndex?: number
  /** Optional stagger delay (ms) when re-entering after a locale switch */
  localeEnterDelayMs?: number
  children: React.ReactNode
}

function hashString(str: string): number {
  let hash = 2166136261
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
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
 * - On locale switches, collapses with an aleatory gravity-drop + bounce and
 *   floats back in once the target language arrives.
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
  localeAnimate = true,
  localeOnly = false,
  localeFallIndex,
  localeEnterDelayMs,
  children,
}) => {
  const reduce = useReducedMotion()
  const instanceId = useId()
  const { transitionPhase, transitionId, enterId } = useLocale()

  const effectiveDelayMs = useMemo(() => {
    if (localeOnly) return 0
    const remainingMs = getRemainingTransitionDelayMs(slug, delayMs)
    if (remainingMs > 0) return remainingMs
    return coldDelayMs > 0 ? coldDelayMs : 0
  }, [slug, delayMs, coldDelayMs, localeOnly])

  const fallParams = useMemo(() => {
    const seedHash = hashString(instanceId)
    const idx = localeFallIndex ?? seedHash % 17
    return createAleatoryFallParams(idx, transitionId, seedHash)
  }, [instanceId, localeFallIndex, transitionId])

  const isLocaleExiting = localeAnimate && !reduce && transitionPhase === 'exiting'
  const isLocaleSwapping = localeAnimate && !reduce && transitionPhase === 'swapping'
  const isLocaleEntering =
    localeAnimate && !reduce && transitionPhase === 'entering' && enterId > 0

  // Key changes ONLY when entering a newly committed locale (`enterId`), so:
  // - During 'exiting': same element falls smoothly from its resting position.
  // - During 'swapping': element stays hidden at opacity 0 (no reverse animation!).
  // - During 'entering': fresh mount plays the exact initial-load entrance from scratch.
  // - During 'idle': same key stays mounted with zero replay.
  const motionKey =
    localeAnimate && !reduce && enterId > 0 ? `locale-enter-${enterId}` : 'initial'

  const enterDelaySec = isLocaleEntering
    ? (localeEnterDelayMs ?? (coldDelayMs > 0 ? coldDelayMs : 60)) / 1000
    : effectiveDelayMs / 1000

  const enterY = yOffset || 14
  const shouldAnimateInitial =
    !reduce && (isLocaleEntering || (!localeOnly && effectiveDelayMs > 0))

  const content = isLocaleSwapping ? (
    <div key={`locale-swap-${transitionId}`} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  ) : (
    <motion.div
      key={motionKey}
      className={className}
      initial={
        shouldAnimateInitial
          ? { opacity: 0, x: xOffset, y: enterY, rotate, scale }
          : false
      }
      animate={
        isLocaleExiting
          ? {
              opacity: [1, 1, 1, 0.95, 0],
              x: [0, fallParams.midX, fallParams.bounceX, fallParams.endX * 0.85, fallParams.endX],
              y: [0, fallParams.midY, fallParams.bounceY, fallParams.endY * 0.82, fallParams.endY],
              rotate: [
                0,
                fallParams.midRot,
                fallParams.bounceRot,
                fallParams.endRot * 0.85,
                fallParams.endRot,
              ],
              scale: [1, 0.995, 0.99, 0.96, 0.94],
            }
          : { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }
      }
      transition={
        isLocaleExiting
          ? {
              duration: fallParams.durationMs / 1000,
              delay: fallParams.delayMs / 1000,
              times: [0, 0.18, 0.3, 0.88, 1],
              ease: [
                [0.55, 0.04, 0.85, 0.3],
                [0.22, 0.85, 0.36, 1],
                [0.55, 0.02, 0.92, 0.18],
                'linear',
              ],
            }
          : shouldAnimateInitial
            ? {
                duration: isLocaleEntering ? Math.max(duration, 0.42) : duration,
                delay: enterDelaySec,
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
