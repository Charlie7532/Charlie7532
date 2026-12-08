import type { FieldHook } from 'payload'

export const formatSlug = (val: string, preserveCase = false): string => {
  const cleaned = val.replace(/ /g, '-').replace(/[^\w-]+/g, '')
  return preserveCase ? cleaned : cleaned.toLowerCase()
}

export const formatSlugHook =
  (fallback: string, options?: { prefixField?: string; preserveCase?: boolean }): FieldHook =>
  ({ data, operation, value }) => {
    const preserveCase = Boolean(options?.preserveCase)

    if (options?.prefixField && data?.slugLock !== false) {
      const prefix = data?.[options.prefixField]
      const suffix = data?.[fallback]
      if (typeof prefix === 'string' && prefix && typeof suffix === 'string' && suffix) {
        return formatSlug(`${prefix}-${suffix}`, preserveCase)
      }
    }

    if (typeof value === 'string' && value.length > 0) {
      return formatSlug(value, preserveCase)
    }

    if (operation === 'create' || !data?.slug) {
      const fallbackData = data?.[fallback]

      if (fallbackData && typeof fallbackData === 'string') {
        const prefix = options?.prefixField ? data?.[options.prefixField] : undefined
        const combined =
          typeof prefix === 'string' && prefix ? `${prefix}-${fallbackData}` : fallbackData
        return formatSlug(combined, preserveCase)
      }
    }

    return value
  }
