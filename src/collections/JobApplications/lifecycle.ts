import { handleBeforeChangeHook } from '@/shared/handlers'
import { detectJobSource } from '@/modules/cv-builder/domain/rules/atsScoringRules'

function formatCurrentMonthYear(date = new Date()): string {
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const yy = String(date.getUTCFullYear()).slice(-2)
  return `${mm}${yy}`
}

/**
 * Auto-detects job source, assigns `versionCode` (MMYY##) when empty,
 * and keeps `slug` synced to `{template}-{versionCode}` (e.g. P01-122601).
 */
const normalizeJobIntake = handleBeforeChangeHook({
  name: 'JobApplications',
  operation: ['create', 'update'],
  guards: [({ req }) => !req.context?.skipHooks],
  handler: async ({ data, originalDoc, req: { payload } }) => {
    if (!data) return data

    const detectedSource = detectJobSource(
      typeof data.jobUrl === 'string' ? data.jobUrl : undefined,
      typeof data.rawJobDescription === 'string' ? data.rawJobDescription : undefined,
      data.source,
    )

    const template = String(data.template || originalDoc?.template || 'P01')
    let versionCode = String(data.versionCode || originalDoc?.versionCode || '').trim()

    if (!versionCode) {
      const prefix = formatCurrentMonthYear()
      const existing = await payload.find({
        collection: 'job-applications',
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
      source: detectedSource,
      template,
      versionCode,
      slug: isLocked || !currentSlug ? expectedCodeSlug : currentSlug,
    }
  },
})

export const jobApplicationsLifecycle = {
  beforeChange: [normalizeJobIntake],
}
