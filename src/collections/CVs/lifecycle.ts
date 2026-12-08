import { handleBeforeChangeHook } from '@/shared/handlers'

function formatCurrentMonthYear(date = new Date()): string {
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const yy = String(date.getUTCFullYear()).slice(-2)
  return `${mm}${yy}`
}

/**
 * Auto-generates `versionCode` (MMYY##, e.g. 122601) when empty,
 * and keeps `slug` synced to `{template}-{versionCode}` (e.g. P01-072401).
 */
const assignVersionAndSlug = handleBeforeChangeHook({
  name: 'CVs',
  operation: ['create', 'update'],
  guards: [({ req }) => !req.context?.skipHooks],
  handler: async ({ data, originalDoc, req: { payload } }) => {
    if (!data) return data

    const template = String(data.template || originalDoc?.template || 'P01')
    let versionCode = String(data.versionCode || originalDoc?.versionCode || '').trim()

    if (!versionCode) {
      const prefix = formatCurrentMonthYear()
      const existing = await payload.find({
        collection: 'cvs',
        where: {
          versionCode: { like: `${prefix}` },
        },
        limit: 100,
        depth: 0,
        overrideAccess: true,
      })
      versionCode = `${prefix}${String(existing.totalDocs + 1).padStart(2, '0')}`
    }

    const expectedCodeSlug = `${template}-${versionCode}`
    const isLocked = (data.slugLock ?? originalDoc?.slugLock ?? true) !== false
    const currentSlug = typeof data.slug === 'string' ? data.slug.trim() : ''

    return {
      ...data,
      template,
      versionCode,
      slug: isLocked || !currentSlug ? expectedCodeSlug : currentSlug,
    }
  },
})

export const cvsLifecycle = {
  beforeChange: [assignVersionAndSlug],
}
