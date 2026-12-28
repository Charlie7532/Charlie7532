import type { AppLocale } from '@/providers/Locale/shared'
import { getProjectsArchive } from '@/collections/Projects/application/useCases/getProjectsArchive'
import {
  getPostsForRelated,
  type PostForRelated,
} from '@/collections/Projects/application/useCases/getRelatedContentForProject'
import type { ProjectArchiveItem } from '@/collections/Projects/domain/models/archive'
import {
  rankRelatedPostsForPost,
  rankRelatedProjectsForPost,
  type RankedRelatedPostForPost,
  type RankedRelatedProjectForPost,
} from '../../domain/rules/postRelatedContentRules'

export type RelatedContentForPost = {
  relatedProjects: RankedRelatedProjectForPost<ProjectArchiveItem>[]
  hasDirectProjectMatch: boolean
  relatedPosts: RankedRelatedPostForPost<PostForRelated>[]
  hasDirectPostMatch: boolean
}

/**
 * Application layer — resolves recommended projects and other articles for a
 * blog post page, reusing the cached `projects` archive and `posts` query.
 */
export async function getRelatedContentForPost({
  post,
  locale = 'en',
}: {
  post: any
  locale?: AppLocale
}): Promise<RelatedContentForPost> {
  const [projects, posts] = await Promise.all([
    getProjectsArchive(locale),
    getPostsForRelated(locale),
  ])

  const projectResult = rankRelatedProjectsForPost(post, projects, 3)
  const postResult = rankRelatedPostsForPost(post, posts, 2)

  return {
    relatedProjects: projectResult.items,
    hasDirectProjectMatch: projectResult.hasDirectMatch,
    relatedPosts: postResult.items,
    hasDirectPostMatch: postResult.hasDirectMatch,
  }
}
