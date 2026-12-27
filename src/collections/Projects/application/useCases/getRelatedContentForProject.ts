import { unstable_cache } from 'next/cache'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { AppLocale } from '@/providers/Locale/shared'
import type { CardPostData } from '@/components/Card'
import { getProjectsArchive } from './getProjectsArchive'
import {
  rankRelatedPosts,
  rankRelatedProjects,
  type RankedRelatedPost,
  type RankedRelatedProject,
  type RelatedPostCandidate,
} from '../../domain/rules/relatedContentRules'
import type { ProjectArchiveItem } from '../../domain/models/archive'

export type PostForRelated = CardPostData & RelatedPostCandidate

export type RelatedContentForProject = {
  relatedProjects: RankedRelatedProject<ProjectArchiveItem>[]
  relatedPosts: RankedRelatedPost<PostForRelated>[]
  hasDirectPostMatch: boolean
}

async function fetchPublishedPostsForRelated(locale: AppLocale): Promise<PostForRelated[]> {
  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'posts',
      depth: 1,
      locale,
      fallbackLocale: 'en',
      pagination: false,
      overrideAccess: false,
      draft: false,
      where: { _status: { equals: 'published' } },
      select: {
        id: true,
        slug: true,
        title: true,
        categories: true,
        heroImage: true,
        publishedAt: true,
        createdAt: true,
        meta: true,
      },
    })
    return result.docs as PostForRelated[]
  } catch {
    return []
  }
}

export async function getPostsForRelated(locale: AppLocale): Promise<PostForRelated[]> {
  const getCached = unstable_cache(
    async () => fetchPublishedPostsForRelated(locale),
    ['posts-for-related', locale],
    {
      tags: ['posts'],
      revalidate: 300,
    },
  )
  return getCached()
}

/**
 * Application layer — resolves related projects and blog articles for a project
 * page based on shared technologies and category tags (cached via Next.js tags).
 */
export async function getRelatedContentForProject({
  project,
  locale = 'en',
}: {
  project: any
  locale?: AppLocale
}): Promise<RelatedContentForProject> {
  const [projects, posts] = await Promise.all([
    getProjectsArchive(locale),
    getPostsForRelated(locale),
  ])

  const relatedProjects = rankRelatedProjects(project, projects, 3)
  const postResult = rankRelatedPosts(project, posts, 2)

  return {
    relatedProjects,
    relatedPosts: postResult.items,
    hasDirectPostMatch: postResult.hasDirectMatch,
  }
}
