'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { DEFAULT_LOCALE, LOCALE_COOKIE, type AppLocale } from './shared'

export type LocaleTransitionPhase = 'idle' | 'exiting' | 'swapping' | 'entering'

/** How long the aleatory collapse-and-bounce exit runs before hiding & swapping (ms) */
export const LOCALE_EXIT_DURATION_MS = 670
const LOCALE_SETTLE_DURATION_MS = 1300
const LOCALE_FAILSAFE_MS = 4000
const DETAIL_ROUTE_RE = /^\/(posts|projects)\/[^/]+/

export interface LocaleContextType {
  locale: AppLocale
  selectedLocale: AppLocale
  setLocale: (locale: AppLocale) => void
  isPending: boolean
  transitionPhase: LocaleTransitionPhase
  /** Increments on every exit so each fall gets a fresh aleatory seed */
  transitionId: number
  /** Increments ONLY when entering a newly committed locale so elements mount fresh like first load */
  enterId: number
}

const LocaleContext = createContext<LocaleContextType>({
  locale: DEFAULT_LOCALE,
  selectedLocale: DEFAULT_LOCALE,
  setLocale: () => {},
  isPending: false,
  transitionPhase: 'idle',
  transitionId: 0,
  enterId: 0,
})

export interface LocaleProviderProps {
  children: React.ReactNode
  initialLocale?: AppLocale
}

export const LocaleProvider: React.FC<LocaleProviderProps> = ({
  children,
  initialLocale = DEFAULT_LOCALE,
}) => {
  const router = useRouter()
  const pathname = usePathname()
  const [locale, setLocaleState] = useState<AppLocale>(initialLocale)
  const [selectedLocale, setSelectedLocale] = useState<AppLocale>(initialLocale)
  const [transitionPhase, setTransitionPhase] = useState<LocaleTransitionPhase>('idle')
  const [transitionId, setTransitionId] = useState<number>(0)
  const [enterId, setEnterId] = useState<number>(0)
  const [isPending, startTransition] = useTransition()

  const exitTimerRef = useRef<number | null>(null)
  const settleTimerRef = useRef<number | null>(null)
  const failsafeTimerRef = useRef<number | null>(null)
  const targetLocaleRef = useRef<AppLocale>(initialLocale)
  const refreshFiredRef = useRef<boolean>(false)

  const clearTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current)
      settleTimerRef.current = null
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current)
      failsafeTimerRef.current = null
    }
  }, [])

  // Clean up timers on unmount
  useEffect(() => clearTimers, [clearTimers])

  // Reset transition phase if the user navigates to another route mid-switch
  useEffect(() => {
    clearTimers()
    refreshFiredRef.current = false
    setTransitionPhase('idle')
  }, [pathname, clearTimers])

  const beginEntering = useCallback(
    (committedLocale: AppLocale) => {
      clearTimers()
      refreshFiredRef.current = false
      setLocaleState(committedLocale)
      setSelectedLocale(committedLocale)
      setEnterId((id) => id + 1)
      setTransitionPhase('entering')
      settleTimerRef.current = window.setTimeout(() => {
        setTransitionPhase('idle')
        settleTimerRef.current = null
      }, LOCALE_SETTLE_DURATION_MS)
    },
    [clearTimers],
  )

  // Keep client state synced when server re-renders with a new initialLocale
  useEffect(() => {
    if (transitionPhase === 'exiting' || transitionPhase === 'swapping') {
      if (refreshFiredRef.current && !isPending && initialLocale === targetLocaleRef.current) {
        beginEntering(initialLocale)
      }
      return
    }

    setLocaleState(initialLocale)
    setSelectedLocale(initialLocale)
    targetLocaleRef.current = initialLocale
  }, [initialLocale, isPending, transitionPhase, beginEntering])

  const setLocale = useCallback(
    (nextLocale: AppLocale) => {
      if (nextLocale === selectedLocale) return

      document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`
      document.documentElement.lang = nextLocale

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const isDetailRoute = Boolean(pathname && DETAIL_ROUTE_RE.test(pathname))

      if (!isDetailRoute || prefersReduced) {
        clearTimers()
        refreshFiredRef.current = false
        targetLocaleRef.current = nextLocale
        setLocaleState(nextLocale)
        setSelectedLocale(nextLocale)
        setTransitionPhase('idle')
        setTransitionId((id) => id + 1)
        setEnterId((id) => id + 1)
        startTransition(() => {
          router.refresh()
        })
        return
      }

      clearTimers()
      setSelectedLocale(nextLocale)
      targetLocaleRef.current = nextLocale

      // If the user switched back to the already-loaded server locale before refresh fired,
      // replay the fresh entrance without an unnecessary round-trip.
      if (
        (transitionPhase === 'exiting' || transitionPhase === 'swapping') &&
        !refreshFiredRef.current &&
        nextLocale === initialLocale
      ) {
        beginEntering(nextLocale)
        return
      }

      refreshFiredRef.current = false
      setTransitionId((id) => id + 1)
      setTransitionPhase('exiting')

      exitTimerRef.current = window.setTimeout(() => {
        exitTimerRef.current = null
        refreshFiredRef.current = true
        // Enter the silent opacity-0 curtain BEFORE swapping content so incoming DOM nodes
        // never flash or replay the fall animation.
        setTransitionPhase('swapping')
        startTransition(() => {
          router.refresh()
        })

        // Safety net: never leave content hidden if refresh fails or stalls
        failsafeTimerRef.current = window.setTimeout(() => {
          failsafeTimerRef.current = null
          beginEntering(targetLocaleRef.current)
        }, LOCALE_FAILSAFE_MS)
      }, LOCALE_EXIT_DURATION_MS)
    },
    [selectedLocale, pathname, transitionPhase, initialLocale, router, clearTimers, beginEntering],
  )

  return (
    <LocaleContext.Provider
      value={{
        locale,
        selectedLocale,
        setLocale,
        isPending: isPending || transitionPhase === 'exiting' || transitionPhase === 'swapping',
        transitionPhase,
        transitionId,
        enterId,
      }}
    >
      {children}
    </LocaleContext.Provider>
  )
}

export const useLocale = (): LocaleContextType => useContext(LocaleContext)
export type { AppLocale } from './shared'
export { DEFAULT_LOCALE, LOCALE_LABELS, SUPPORTED_LOCALES } from './shared'
