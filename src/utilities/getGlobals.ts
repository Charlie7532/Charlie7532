import type { Config } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import type { AppLocale } from '@/providers/Locale/shared'

type Global = keyof Config['globals']
type GlobalData<TSlug extends Global> = Config['globals'][TSlug]

const isMissingRelationError = (error: unknown): boolean => {
  return error instanceof Error && /relation .* does not exist/i.test(error.message)
}

async function getGlobal<TSlug extends Global>(
  slug: TSlug,
  depth = 0,
  locale?: AppLocale,
): Promise<GlobalData<TSlug> | null> {
  try {
    const payload = await getPayload({ config: configPromise })

    const global = await payload.findGlobal({
      slug,
      depth,
      ...(locale ? { locale, fallbackLocale: 'en' as const } : {}),
      overrideAccess: true,
    })

    return global as GlobalData<TSlug>
  } catch (error) {
    const reason = isMissingRelationError(error)
      ? 'the Payload/Postgres schema is out of sync'
      : 'an unexpected error occurred'

    console.warn(
      `[getCachedGlobal] Failed to load global "${slug}" because ${reason}. Returning null so the page can still render.`,
      error,
    )

    return null
  }
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedGlobal = <TSlug extends Global>(
  slug: TSlug,
  depth = 0,
  locale?: AppLocale,
) =>
  unstable_cache(async () => getGlobal(slug, depth, locale), [slug, String(depth), locale ?? 'default'], {
    tags: [`global_${slug}`],
  })
