import { cookies, headers } from 'next/headers'
import { DEFAULT_LOCALE, isValidLocale, LOCALE_COOKIE, type AppLocale } from '@/providers/Locale/shared'

/**
 * Resolves the active frontend locale on the server.
 * Priority: explicit `app-locale` cookie -> `Accept-Language` header -> DEFAULT_LOCALE ('en').
 */
export async function getLocale(): Promise<AppLocale> {
  try {
    const cookieStore = await cookies()
    const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value
    if (isValidLocale(cookieLocale)) {
      return cookieLocale
    }

    const headerStore = await headers()
    const acceptLanguage = headerStore.get('accept-language')
    if (acceptLanguage) {
      const preferred = acceptLanguage
        .split(',')
        .map((part) => part.split(';')[0]?.trim().toLowerCase().slice(0, 2))
        .find((lang) => isValidLocale(lang))

      if (preferred && isValidLocale(preferred)) {
        return preferred
      }
    }
  } catch {
    // Fallback gracefully during static generation or contexts without request headers
  }

  return DEFAULT_LOCALE
}
