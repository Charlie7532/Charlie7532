'use client'

import { useSyncExternalStore } from 'react'
import {
  getActiveTransitionSlug,
  subscribeActiveTransitionSlug,
} from '@/utilities/transitionPreviewStore'

/**
 * Returns the single slug whose archive card should mount named `<ViewTransition>`
 * wrappers, keeping all other cards as plain DOM nodes to prevent scroll-layer glitches.
 */
export const useActiveTransitionSlug = (): string | null =>
  useSyncExternalStore(subscribeActiveTransitionSlug, getActiveTransitionSlug, () => null)
