export const SUPPORTED_LOCALES = ['en', 'es'] as const

export type AppLocale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: AppLocale = 'en'

export const LOCALE_COOKIE = 'app-locale'

export const LOCALE_LABELS: Record<AppLocale, { short: string; native: string }> = {
  en: { short: 'EN', native: 'English' },
  es: { short: 'ES', native: 'Español' },
}

export function isValidLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value)
}

export function resolveLocale(value?: string | null): AppLocale {
  if (isValidLocale(value)) return value
  return DEFAULT_LOCALE
}
