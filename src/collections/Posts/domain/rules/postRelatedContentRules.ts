/**
 * Domain layer — pure scoring & ranking rules for related projects and other
 * articles shown at the end of a blog post. Zero external dependencies, zero I/O.
 */

import type {
  RelatedCategoryRef,
  RelatedPostCandidate,
  RelatedProjectCandidate,
} from '@/collections/Projects/domain/rules/relatedContentRules'

export type RankedRelatedProjectForPost<T extends RelatedProjectCandidate> = {
  item: T
  score: number
  matchedCategories: string[]
  matchedTechnologies: string[]
}

export type RankedRelatedPostForPost<T extends RelatedPostCandidate> = {
  item: T
  score: number
  isManual: boolean
  matchedCategories: string[]
}

export type PostWithManualRelated = RelatedPostCandidate & {
  relatedPosts?: Array<number | string | { id?: number | string | null; slug?: string | null }> | null
}

type NormalizedEntry = {
  id: string | null
  normalized: string | null
  display: string | null
}

const normalizeText = (value?: string | null): string | null => {
  if (!value) return null
  const clean = value.trim().toLowerCase()
  return clean.length > 0 ? clean : null
}

const extractCategories = (categories?: RelatedCategoryRef[] | null): NormalizedEntry[] => {
  const entries: NormalizedEntry[] = []
  const seenKeys = new Set<string>()

  for (const cat of categories ?? []) {
    if (cat === null || cat === undefined) continue
    const isObj = typeof cat === 'object'
    const idRaw = isObj ? cat.id : cat
    const display = isObj ? cat.title?.trim() || null : null
    const id = idRaw !== null && idRaw !== undefined && String(idRaw).trim() !== '' ? String(idRaw) : null
    const normalized = normalizeText(display)
    if (!id && !normalized) continue

    const key = normalized ? `n:${normalized}` : `id:${id}`
    if (seenKeys.has(key)) continue
    seenKeys.add(key)

    entries.push({ id, normalized, display })
  }

  return entries
}

const extractTechnologies = (project: RelatedProjectCandidate): NormalizedEntry[] => {
  const entries: NormalizedEntry[] = []
  const seenKeys = new Set<string>()

  const push = (idRaw: number | string | null | undefined, nameRaw: string | null | undefined) => {
    const id = idRaw !== null && idRaw !== undefined && String(idRaw).trim() !== '' ? String(idRaw) : null
    const display = nameRaw?.trim() || null
    const normalized = normalizeText(display)
    if (!id && !normalized) return

    const key = normalized ? `n:${normalized}` : `id:${id}`
    if (seenKeys.has(key)) return
    seenKeys.add(key)

    entries.push({ id, normalized, display })
  }

  for (const tech of project.populatedTechnologies ?? []) {
    if (tech && typeof tech === 'object') {
      push(tech.id, tech.name)
    }
  }

  for (const tech of project.technologies ?? []) {
    if (tech === null || tech === undefined) continue
    if (typeof tech === 'object') {
      push(tech.id, tech.name)
    } else {
      push(tech, null)
    }
  }

  return entries
}

const matchesEntry = (target: NormalizedEntry, candidate: NormalizedEntry): boolean => {
  if (target.id && candidate.id && target.id === candidate.id) return true
  if (target.normalized && candidate.normalized && target.normalized === candidate.normalized) return true
  return false
}

const entryKey = (entry: NormalizedEntry): string =>
  entry.normalized ? `n:${entry.normalized}` : `id:${entry.id ?? ''}`

const escapeRegex = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const containsKeyword = (haystack: string, keyword: string): boolean => {
  if (keyword.length < 2 || !haystack) return false
  const escaped = escapeRegex(keyword)
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i')
  return pattern.test(haystack)
}

const compareDesc = (a?: string | null, b?: string | null): number => {
  if (a === b) return 0
  if (!a) return 1
  if (!b) return -1
  return a < b ? 1 : -1
}

const compareProjectRecency = (a: RelatedProjectCandidate, b: RelatedProjectCandidate): number => {
  const startCmp = compareDesc(a.startDate, b.startDate)
  if (startCmp !== 0) return startCmp
  return compareDesc(a.createdAt, b.createdAt)
}

const comparePostRecency = (a: RelatedPostCandidate, b: RelatedPostCandidate): number => {
  const pubCmp = compareDesc(a.publishedAt, b.publishedAt)
  if (pubCmp !== 0) return pubCmp
  return compareDesc(a.createdAt, b.createdAt)
}

const isSamePost = (a: RelatedPostCandidate, b: RelatedPostCandidate): boolean => {
  if (a.id !== null && a.id !== undefined && b.id !== null && b.id !== undefined) {
    if (String(a.id) === String(b.id)) return true
  }
  if (a.slug && b.slug && a.slug === b.slug) return true
  return false
}

/**
 * Ranks recommended projects for a blog post by shared category tags (+5) and
 * project technology/category keyword matches inside the post's title and meta
 * description (+3). Gracefully backfills with newest projects up to `limit`.
 */
export function rankRelatedProjectsForPost<T extends RelatedProjectCandidate>(
  post: RelatedPostCandidate,
  projects: T[],
  limit = 3,
): { items: RankedRelatedProjectForPost<T>[]; hasDirectMatch: boolean } {
  if (limit <= 0 || projects.length === 0) {
    return { items: [], hasDirectMatch: false }
  }

  const postCats = extractCategories(post.categories)
  const haystack = `${post.title ?? ''} ${post.meta?.description ?? ''}`

  const scored: RankedRelatedProjectForPost<T>[] = projects.map((project) => {
    const projectCats = extractCategories(project.categories)
    const projectTechs = extractTechnologies(project)

    const matchedCategories: string[] = []
    const matchedCatKeys = new Set<string>()
    for (const pCat of projectCats) {
      const match = postCats.find((c) => matchesEntry(c, pCat))
      if (match) {
        const key = entryKey(pCat)
        if (!matchedCatKeys.has(key)) {
          matchedCatKeys.add(key)
          const label = pCat.display ?? match.display
          if (label) matchedCategories.push(label)
        }
      }
    }

    const matchedTechnologies: string[] = []
    const matchedTechKeys = new Set<string>()
    for (const tech of projectTechs) {
      if (tech.normalized && tech.display && containsKeyword(haystack, tech.normalized)) {
        const key = entryKey(tech)
        if (!matchedTechKeys.has(key)) {
          matchedTechKeys.add(key)
          matchedTechnologies.push(tech.display)
        }
      }
    }

    // Count category title keyword mentions only if not already counted via ID/title overlap
    let keywordCategoryHits = 0
    for (const cat of projectCats) {
      if (
        cat.normalized &&
        !matchedCatKeys.has(entryKey(cat)) &&
        containsKeyword(haystack, cat.normalized)
      ) {
        keywordCategoryHits++
      }
    }

    const score =
      matchedCatKeys.size * 5 + (matchedTechKeys.size + keywordCategoryHits) * 3

    return {
      item: project,
      score,
      matchedCategories,
      matchedTechnologies,
    }
  })

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return compareProjectRecency(a.item, b.item)
  })

  const items = scored.slice(0, limit)
  return {
    items,
    hasDirectMatch: items.some((entry) => entry.score > 0),
  }
}

/**
 * Ranks other blog posts for the current post: manually curated `relatedPosts`
 * always rank first (+100), followed by shared category tags (+5), and finally
 * newest published posts as a graceful backfill.
 */
export function rankRelatedPostsForPost<T extends RelatedPostCandidate>(
  currentPost: PostWithManualRelated,
  posts: T[],
  limit = 2,
): { items: RankedRelatedPostForPost<T>[]; hasDirectMatch: boolean } {
  if (limit <= 0 || posts.length === 0) {
    return { items: [], hasDirectMatch: false }
  }

  const currentCats = extractCategories(currentPost.categories)
  const manualIds = new Set<string>()
  const manualSlugs = new Set<string>()

  for (const rel of currentPost.relatedPosts ?? []) {
    if (rel === null || rel === undefined) continue
    if (typeof rel === 'object') {
      if (rel.id !== null && rel.id !== undefined) manualIds.add(String(rel.id))
      if (rel.slug) manualSlugs.add(rel.slug)
    } else {
      manualIds.add(String(rel))
    }
  }

  const scored: RankedRelatedPostForPost<T>[] = []

  for (const candidate of posts) {
    if (isSamePost(currentPost, candidate)) continue

    const isManual =
      (candidate.id !== null && candidate.id !== undefined && manualIds.has(String(candidate.id))) ||
      Boolean(candidate.slug && manualSlugs.has(candidate.slug))

    const candCats = extractCategories(candidate.categories)
    const matchedCategories: string[] = []
    const matchedCatKeys = new Set<string>()
    for (const cCat of candCats) {
      const match = currentCats.find((c) => matchesEntry(c, cCat))
      if (match) {
        const key = entryKey(cCat)
        if (!matchedCatKeys.has(key)) {
          matchedCatKeys.add(key)
          const label = cCat.display ?? match.display
          if (label) matchedCategories.push(label)
        }
      }
    }

    const score = (isManual ? 100 : 0) + matchedCatKeys.size * 5

    scored.push({
      item: candidate,
      score,
      isManual,
      matchedCategories,
    })
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return comparePostRecency(a.item, b.item)
  })

  const items = scored.slice(0, limit)
  return {
    items,
    hasDirectMatch: items.some((entry) => entry.score > 0),
  }
}
