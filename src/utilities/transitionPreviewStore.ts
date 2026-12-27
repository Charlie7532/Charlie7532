/**
 * Synchronous in-memory client store for instant shared-element transitions.
 *
 * Responsibilities:
 * 1. Proactively caches hero preview data for every visible project/post card
 *    in the archive (even before the user clicks) so opening any item from an
 *    archive never flashes a hero skeleton.
 * 2. Caches the ordered Projects archive list so clicking `← Projects`
 *    immediately commits the real archive cards inside `projects/loading.tsx`.
 * 3. Remembers the scroll position on `/projects` when clicking a card and
 *    restores it ONLY when explicitly returning via the `← Projects` button
 *    (top-navbar clicks still start at the top).
 */
const MAX_ENTRIES = 64

type PreviewRecord = {
  slug?: string | null
  [key: string]: unknown
}

const projectPreviews = new Map<string, PreviewRecord>()
const postPreviews = new Map<string, PreviewRecord>()
let archiveProjectsCache: PreviewRecord[] | null = null

let savedArchiveScrollY: number | null = null
let pendingArchiveReturn = false

const setBounded = (map: Map<string, PreviewRecord>, key: string, value: PreviewRecord): void => {
  if (map.has(key)) {
    map.delete(key)
  } else if (map.size >= MAX_ENTRIES) {
    const oldestKey = map.keys().next().value
    if (oldestKey !== undefined) {
      map.delete(oldestKey)
    }
  }
  map.set(key, value)
}

export const setProjectTransitionPreview = (project?: PreviewRecord | null): void => {
  if (!project?.slug) return
  setBounded(projectPreviews, project.slug, project)
}

export const seedProjectTransitionPreviews = (projects?: PreviewRecord[] | null): void => {
  if (!projects || !projects.length) return
  for (const project of projects) {
    setProjectTransitionPreview(project)
  }
}

export const getProjectTransitionPreview = (slug?: string | null): any | null => {
  if (!slug) return null
  return projectPreviews.get(slug) ?? null
}

export const setArchiveProjectsCache = (projects?: PreviewRecord[] | null): void => {
  if (!projects) return
  archiveProjectsCache = projects
  seedProjectTransitionPreviews(projects)
}

export const getArchiveProjectsCache = (): any[] | null => archiveProjectsCache

export const saveProjectsArchiveScroll = (_slug?: string | null): void => {
  if (typeof window === 'undefined') return
  savedArchiveScrollY = window.scrollY
}

export const markProjectsReturnPending = (): void => {
  if (savedArchiveScrollY !== null) {
    pendingArchiveReturn = true
  }
}

export const getPendingProjectsReturnScroll = (): number | null =>
  pendingArchiveReturn && savedArchiveScrollY !== null ? savedArchiveScrollY : null

export const clearPendingProjectsReturn = (): void => {
  pendingArchiveReturn = false
}

export const setPostTransitionPreview = (post?: PreviewRecord | null): void => {
  if (!post?.slug) return
  setBounded(postPreviews, post.slug, post)
}

export const getPostTransitionPreview = (slug?: string | null): any | null => {
  if (!slug) return null
  return postPreviews.get(slug) ?? null
}
