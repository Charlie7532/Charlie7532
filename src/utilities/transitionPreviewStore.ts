/**
 * Unified client-side in-memory store for Netflix-style archive navigation:
 * 1. Proactively caches hero preview data for every visible project/post card
 *    so opening any item from an archive never flashes a hero skeleton.
 * 2. Caches ordered archive lists per route so back navigation preserves the
 *    exact order instantaneously (including inside `loading.tsx`).
 * 3. Remembers the exact archive origin route and `scrollY` per content kind
 *    (`projects` | `posts`) and restores scroll synchronously before paint ONLY
 *    when returning via an in-page Back button (navbar clicks start at y = 0).
 * 4. Tracks visited archive routes so `<Reveal>` skips its `y: +32` / fade
 *    re-entry animation on return—eliminating jumps during reverse morphs.
 */
const MAX_ENTRIES = 64

/** Shared timing constants (ms) synced with `.morph` / `.morph-text` in globals.css */
export const HERO_MORPH_DURATION_MS = 460
export const HERO_SECONDARY_DELAY_MS = 480
export const HERO_STATS_DELAY_MS = 600
export const BODY_REVEAL_DELAY_MS = 860
export const SIDEBAR_REVEAL_DELAY_MS = 1100

export type ArchiveKind = 'projects' | 'posts'

export type ArchiveOrigin = {
  path: string
  scrollY: number
  slug: string
}

type PreviewRecord = {
  slug?: string | null
  [key: string]: unknown
}

const projectPreviews = new Map<string, PreviewRecord>()
const postPreviews = new Map<string, PreviewRecord>()
const archiveDocsCache = new Map<string, PreviewRecord[]>()
const visitedArchiveRoutes = new Set<string>()

const lastOriginByKind: Record<ArchiveKind, ArchiveOrigin | null> = {
  projects: null,
  posts: null,
}

let pendingReturn: { path: string; scrollY: number; slug: string } | null = null
let activeForwardTransition: { slug: string; startedAt: number } | null = null
let activeTransitionSlug: string | null = null
const activeSlugListeners = new Set<() => void>()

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

/* ── Individual hero preview caches ───────────────────────────────────────── */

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

export const setPostTransitionPreview = (post?: PreviewRecord | null): void => {
  if (!post?.slug) return
  setBounded(postPreviews, post.slug, post)
}

export const seedPostTransitionPreviews = (posts?: PreviewRecord[] | null): void => {
  if (!posts || !posts.length) return
  for (const post of posts) {
    setPostTransitionPreview(post)
  }
}

export const getPostTransitionPreview = (slug?: string | null): any | null => {
  if (!slug) return null
  return postPreviews.get(slug) ?? null
}

/* ── Ordered archive docs cache per route ─────────────────────────────────── */

export const setArchiveDocsCache = (
  path: string,
  kind: ArchiveKind,
  docs?: PreviewRecord[] | null,
): void => {
  if (!path || !docs || !docs.length) return
  archiveDocsCache.set(path, docs)
  if (kind === 'projects') {
    seedProjectTransitionPreviews(docs)
  } else {
    seedPostTransitionPreviews(docs)
  }
}

export const getArchiveDocsCache = (path: string): any[] | null =>
  archiveDocsCache.get(path) ?? null

export const setArchiveProjectsCache = (projects?: PreviewRecord[] | null): void => {
  setArchiveDocsCache('/projects', 'projects', projects)
}

export const getArchiveProjectsCache = (): any[] | null => getArchiveDocsCache('/projects')

/* ── Visited route tracking (skips Reveal re-entry on return) ─────────────── */

export const markArchiveRouteVisited = (path?: string | null): void => {
  if (!path) return
  visitedArchiveRoutes.add(path)
}

export const hasVisitedArchiveRoute = (path?: string | null): boolean =>
  path ? visitedArchiveRoutes.has(path) : false

/* ── Origin route & scroll restoration memory ─────────────────────────────── */

export const saveArchiveOrigin = (
  kind: ArchiveKind,
  path: string,
  slug?: string | null,
): void => {
  if (typeof window === 'undefined' || !path || !slug) return
  lastOriginByKind[kind] = {
    path,
    scrollY: window.scrollY,
    slug,
  }
}

export const getArchiveOrigin = (kind: ArchiveKind): ArchiveOrigin | null =>
  lastOriginByKind[kind]

export const markArchiveReturnPending = (kind: ArchiveKind): void => {
  clearForwardTransition()
  const origin = lastOriginByKind[kind]
  if (origin) {
    pendingReturn = { path: origin.path, scrollY: origin.scrollY, slug: origin.slug }
    setActiveTransitionSlug(origin.slug)
  }
}

/* ── Active transition slug (scopes view-transition-name to one card) ─────── */

export const setActiveTransitionSlug = (slug?: string | null): void => {
  const next = slug ?? null
  if (activeTransitionSlug === next) return
  activeTransitionSlug = next
  for (const listener of activeSlugListeners) {
    listener()
  }
}

export const getActiveTransitionSlug = (): string | null => activeTransitionSlug

export const subscribeActiveTransitionSlug = (listener: () => void): (() => void) => {
  activeSlugListeners.add(listener)
  return () => {
    activeSlugListeners.delete(listener)
  }
}

/* ── Forward transition timing (keeps secondary elements hidden until morph ends) ── */

export const markForwardTransitionStart = (slug?: string | null): void => {
  if (typeof performance === 'undefined' || !slug) return
  activeForwardTransition = {
    slug,
    startedAt: performance.now(),
  }
}

export const clearForwardTransition = (): void => {
  activeForwardTransition = null
}

export const getRemainingTransitionDelayMs = (
  slug: string | null | undefined,
  targetDelayMs: number,
): number => {
  if (typeof performance === 'undefined' || !slug) return 0
  if (!activeForwardTransition || activeForwardTransition.slug !== slug) return 0
  const elapsed = performance.now() - activeForwardTransition.startedAt
  if (elapsed < 0 || elapsed > 2500) return 0
  return Math.max(0, targetDelayMs - elapsed)
}

export const getPendingArchiveReturnScroll = (path?: string | null): number | null => {
  if (!pendingReturn || !path) return null
  return pendingReturn.path === path ? pendingReturn.scrollY : null
}

export const getPendingArchiveReturnSlug = (path?: string | null): string | null => {
  if (!pendingReturn || !path) return null
  return pendingReturn.path === path ? pendingReturn.slug : null
}

export const clearPendingArchiveReturn = (path?: string | null): void => {
  if (!pendingReturn) return
  if (!path || pendingReturn.path === path) {
    pendingReturn = null
  }
}

/* ── Legacy wrappers (kept safe for any remaining callers) ────────────────── */

export const saveProjectsArchiveScroll = (slug?: string | null): void => {
  saveArchiveOrigin('projects', '/projects', slug)
}

export const markProjectsReturnPending = (): void => {
  markArchiveReturnPending('projects')
}

export const getPendingProjectsReturnScroll = (): number | null =>
  getPendingArchiveReturnScroll('/projects')

export const clearPendingProjectsReturn = (): void => {
  clearPendingArchiveReturn('/projects')
}
