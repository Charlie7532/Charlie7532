'use client'

import React, { createContext, use, useState, useEffect, useCallback } from 'react'
import { flushSync } from 'react-dom'

import type { Theme, ThemeContextType, ThemeProviderProps, ThemeTransitionOrigin } from './types'
import { themeLocalStorageKey } from './ThemeSelector/types'

const initialContext: ThemeContextType = {
  setTheme: () => null,
  theme: undefined,
  resolvedTheme: undefined,
}

const ThemeContext = createContext(initialContext)

function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
}

function resolveOriginCoords(
  origin?: ThemeTransitionOrigin | HTMLElement | null,
): ThemeTransitionOrigin | null {
  if (typeof window === 'undefined') return null
  if (origin && 'x' in origin && 'y' in origin) {
    return origin
  }
  const el =
    origin instanceof HTMLElement
      ? origin
      : document.querySelector<HTMLElement>('[data-theme-switch]')
  if (!el) return null
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 && rect.height === 0) return null
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
}

export const ThemeProvider = ({
  children,
  themeMode = 'both',
  defaultTheme = 'system',
}: ThemeProviderProps) => {
  const forcedTheme: Theme | null =
    themeMode === 'light-only' ? 'light' : themeMode === 'dark-only' ? 'dark' : null

  // Stored preference: 'light' | 'dark' | null (null = follow system)
  const [stored, setStored] = useState<Theme | null>(null)

  // On mount: read localStorage and apply
  useEffect(() => {
    if (forcedTheme) {
      applyTheme(forcedTheme)
      return
    }
    const saved = localStorage.getItem(themeLocalStorageKey)
    const resolved = saved === 'light' || saved === 'dark' ? (saved as Theme) : null
    setStored(resolved)
    applyTheme(resolved ?? (defaultTheme === 'system' ? getSystemTheme() : (defaultTheme as Theme)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Follow system preference when no explicit preference is stored
  useEffect(() => {
    if (forcedTheme || stored !== null) return
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => applyTheme(mql.matches ? 'dark' : 'light')
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [forcedTheme, stored])

  const setTheme = useCallback(
    (t: Theme | null, origin?: ThemeTransitionOrigin | HTMLElement | null) => {
      if (themeMode !== 'both') return

      const nextResolved: Theme = t === null ? getSystemTheme() : t
      const currentAttr = document.documentElement.getAttribute('data-theme')

      const commit = () => {
        if (t === null) {
          localStorage.removeItem(themeLocalStorageKey)
          setStored(null)
        } else {
          localStorage.setItem(themeLocalStorageKey, t)
          setStored(t)
        }
        applyTheme(nextResolved)
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const coords = resolveOriginCoords(origin)
      const canAnimate =
        !prefersReduced &&
        currentAttr !== nextResolved &&
        coords !== null &&
        typeof document !== 'undefined' &&
        typeof document.startViewTransition === 'function'

      if (!canAnimate) {
        commit()
        return
      }

      const x = Math.round(coords.x)
      const y = Math.round(coords.y)
      const maxRadius = Math.ceil(
        Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)),
      )

      const root = document.documentElement
      root.dataset.themeTransitioning = 'true'

      // Remove any stale style from a rapid previous click
      document
        .querySelectorAll('style[data-theme-view-transition]')
        .forEach((el) => el.remove())

      // Drive the circular clip-path reveal directly with CSS @keyframes so the
      // animation is active on frame 0 (avoids Chrome ending the transition before
      // a transition.ready WAAPI callback runs).
      const style = document.createElement('style')
      style.dataset.themeViewTransition = 'true'
      style.textContent = `
        :root {
          view-transition-name: root !important;
        }
        @keyframes theme-ripple-reveal {
          from {
            clip-path: circle(0px at ${x}px ${y}px);
          }
          to {
            clip-path: circle(${maxRadius}px at ${x}px ${y}px);
          }
        }
        ::view-transition-group(root) {
          animation-duration: 750ms;
        }
        ::view-transition-old(root) {
          animation: none;
          mix-blend-mode: normal;
          z-index: 1;
        }
        ::view-transition-new(root) {
          animation: theme-ripple-reveal 750ms cubic-bezier(0.22, 1, 0.36, 1) both;
          mix-blend-mode: normal;
          z-index: 9999;
        }
      `
      document.head.appendChild(style)

      const cleanup = () => {
        style.remove()
        if (!document.querySelector('style[data-theme-view-transition]')) {
          delete root.dataset.themeTransitioning
        }
      }

      const transition = document.startViewTransition(() => {
        flushSync(() => {
          commit()
        })
      })

      transition.finished.finally(cleanup)
    },
    [themeMode],
  )

  const resolvedTheme: Theme =
    forcedTheme ?? stored ?? (defaultTheme === 'system' ? getSystemTheme() : (defaultTheme as Theme))

  return (
    <ThemeContext
      value={{
        setTheme,
        theme: forcedTheme ?? stored ?? undefined,
        resolvedTheme,
      }}
    >
      {children}
    </ThemeContext>
  )
}

export const useTheme = (): ThemeContextType => use(ThemeContext)

// Re-export types for convenience
export type {
  Theme,
  ThemeMode,
  DefaultTheme,
  ThemeContextType,
  ThemeProviderProps,
  ThemeTransitionOrigin,
} from './types'
export { themeIsValid } from './types'
