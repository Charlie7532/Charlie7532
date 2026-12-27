import { unstable_cache } from 'next/cache'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { AppLocale } from '@/providers/Locale/shared'

import {
    type ProjectArchiveItem,
} from '../../domain/models/archive'
import { orderProjectsForArchive } from '../../domain/rules/projectOrderRules'

/**
 * Application layer — server-side projects archive use case (Local API).
 *
 * Fetches every published project once and lets the domain rule own the
 * ordering: most recently started first, projects without a start date
 * sinking to the end.
 *
 * Cached under the `'projects'` tag (revalidated immediately on project
 * publish/update/delete, with a 60s fallback window).
 */

async function fetchProjectsArchive(locale: AppLocale): Promise<ProjectArchiveItem[]> {
    try {
        const payload = await getPayload({ config: configPromise })
        const result = await payload.find({
            collection: 'projects',
            depth: 1,
            locale,
            fallbackLocale: 'en',
            pagination: false,
            overrideAccess: false,
            where: { _status: { equals: 'published' } },
            select: {
                title: true,
                slug: true,
                summary: true,
                meta: true,
                heroStyle: true,
                heroImage: true,
                role: true,
                duration: true,
                liveUrl: true,
                repoUrl: true,
                categories: true,
                startDate: true,
                createdAt: true,
                completedAt: true,
                populatedClients: true,
                populatedTechnologies: true,
            },
        })
        return orderProjectsForArchive(result.docs as ProjectArchiveItem[])
    } catch {
        return []
    }
}

export async function getProjectsArchive(locale: AppLocale = 'en'): Promise<ProjectArchiveItem[]> {
    const getCached = unstable_cache(
        async () => fetchProjectsArchive(locale),
        ['projects-archive', locale],
        {
            tags: ['projects'],
            revalidate: 60,
        },
    )
    return getCached()
}
