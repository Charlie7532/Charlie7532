/**
 * Synchronous in-memory client store for instant shared-element hero previews.
 *
 * When a user clicks a project or post card, we stash its already-loaded card
 * data here right before navigation starts. `loading.tsx` reads it
 * synchronously during render so the real hero (cover image, title, summary,
 * heroStyle) commits in the exact same frame as the ViewTransition—while only
 * the body below displays a skeleton until the server finishes streaming.
 */
const MAX_ENTRIES = 24

type PreviewRecord = {
  slug?: string | null
  [key: string]: unknown
}

const projectPreviews = new Map<string, PreviewRecord>()
const postPreviews = new Map<string, PreviewRecord>()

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

export const getProjectTransitionPreview = (slug?: string | null): any | null => {
  if (!slug) return null
  return projectPreviews.get(slug) ?? null
}

export const setPostTransitionPreview = (post?: PreviewRecord | null): void => {
  if (!post?.slug) return
  setBounded(postPreviews, post.slug, post)
}

export const getPostTransitionPreview = (slug?: string | null): any | null => {
  if (!slug) return null
  return postPreviews.get(slug) ?? null
}
