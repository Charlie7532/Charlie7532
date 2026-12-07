'use client'

import React, { createContext, useCallback, useContext, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { DEFAULT_LOCALE, LOCALE_COOKIE, type AppLocale } from './shared'

export interface LocaleContextType {
  locale: AppLocale
  setLocale: (locale: AppLocale) => void
  isPending: boolean
}

const LocaleContext = createContext<LocaleContextType>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  isPending: false,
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
  const [locale, setLocaleState] = useState<AppLocale>(initialLocale)
  const [isPending, startTransition] = useTransition()

  // Keep client state synced if server re-renders with a different initialLocale
  useEffect(() => {
    setLocaleState(initialLocale)
  }, [initialLocale])

  const setLocale = useCallback(
    (nextLocale: AppLocale) => {
      if (nextLocale === locale) return

      setLocaleState(nextLocale)
      document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`
      document.documentElement.lang = nextLocale

      startTransition(() => {
        router.refresh()
      })
    },
    [locale, router],
  )

  return (
    <LocaleContext.Provider value={{ locale, setLocale, isPending }}>
      {children}
    </LocaleContext.Provider>
  )
}

export const useLocale = (): LocaleContextType => useContext(LocaleContext)
export type { AppLocale } from './shared'
export { DEFAULT_LOCALE, LOCALE_LABELS, SUPPORTED_LOCALES } from './shared'
