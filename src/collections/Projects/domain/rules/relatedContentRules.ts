/**
 * Domain layer — pure scoring & ranking rules for related projects and blog posts.
 * Zero external dependencies, zero I/O.
 */

export type RelatedCategoryRef =
  | number
  | string
  | { id?: number | string | null; title?: string | null }
  | null
  | undefined

export type RelatedTechRef =
  | number
  | string
  | { id?: number | string | null; name?: string | null }
  | null
  | undefined

export type RelatedProjectCandidate = {
  id?: number | string | null
  slug?: string | null
  categories?: RelatedCategoryRef[] | null
  populatedTechnologies?: Array<{ id?: number | string | null; name?: string | null }> | null
  technologies?: RelatedTechRef[] | null
  startDate?: string | null
  createdAt?: string | null
}

export type RelatedPostCandidate = {
  id?: number | string | null
  slug?: string | null
  title?: string | null
  categories?: RelatedCategoryRef[] | null
  meta?: { description?: string | null } | null
  publishedAt?: string | null
  createdAt?: string | null
}

export type RankedRelatedProject<T extends RelatedProjectCandidate> = {
  item: T
  score: number
  matchedTechnologies: string[]
  matchedCategories: string[]
}

export type RankedRelatedPost<T extends RelatedPostCandidate> = {
  item: T
  score: number
  matchedCategories: string[]
  matchedKeywords: string[]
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

const extractCategories = (
  categories?: RelatedCategoryRef[] | null,
): NormalizedEntry[] => {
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

const isSameProject = (a: RelatedProjectCandidate, b: RelatedProjectCandidate): boolean => {
  if (a.id !== null && a.id !== undefined && b.id !== null && b.id !== undefined) {
    if (String(a.id) === String(b.id)) return true
  }
  if (a.slug && b.slug && a.slug === b.slug) return true
  return false
}

/**
 * Ranks related projects by shared technologies (+3) and shared category tags (+2),
 * using Jaccard overlap as a tie-breaker and recency as a fallback backfill.
 */
export function rankRelatedProjects<T extends RelatedProjectCandidate>(
  current: RelatedProjectCandidate,
  candidates: T[],
  limit = 3,
): RankedRelatedProject<T>[] {
  if (limit <= 0) return []

  const currentTechs = extractTechnologies(current)
  const currentCats = extractCategories(current.categories)

  const scored: RankedRelatedProject<T>[] = []

  for (const candidate of candidates) {
    if (isSameProject(current, candidate)) continue

    const candTechs = extractTechnologies(candidate)
    const candCats = extractCategories(candidate.categories)

    const matchedTechnologies: string[] = []
    const matchedTechKeys = new Set<string>()
    for (const cTech of candTechs) {
      const match = currentTechs.find((t) => matchesEntry(t, cTech))
      if (match) {
        const key = entryKey(cTech)
        if (!matchedTechKeys.has(key)) {
          matchedTechKeys.add(key)
          const label = cTech.display ?? match.display
          if (label) matchedTechnologies.push(label)
        }
      }
    }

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

    const sharedTechCount = matchedTechKeys.size
    const sharedCatCount = matchedCatKeys.size
    const sharedTotal = sharedTechCount + sharedCatCount

    let score = sharedTechCount * 3 + sharedCatCount * 2
    if (sharedTotal > 0) {
      const unionKeys = new Set<string>()
      for (const t of currentTechs) unionKeys.add(`t:${entryKey(t)}`)
      for (const t of candTechs) unionKeys.add(`t:${entryKey(t)}`)
      for (const c of currentCats) unionKeys.add(`c:${entryKey(c)}`)
      for (const c of candCats) unionKeys.add(`c:${entryKey(c)}`)
      const unionTotal = Math.max(unionKeys.size, 1)
      score += sharedTotal / unionTotal
    }

    scored.push({
      item: candidate,
      score,
      matchedTechnologies,
      matchedCategories,
    })
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return compareProjectRecency(a.item, b.item)
  })

  return scored.slice(0, limit)
}

/**
 * Ranks related blog posts for a project by shared categories (+5) and keyword
 * overlap against the project's technologies and category titles (+3).
 * Gracefully backfills with newest published posts up to `limit`.
 */
export function rankRelatedPosts<T extends RelatedPostCandidate>(
  current: RelatedProjectCandidate,
  posts: T[],
  limit = 2,
): { items: RankedRelatedPost<T>[]; hasDirectMatch: boolean } {
  if (limit <= 0 || posts.length === 0) {
    return { items: [], hasDirectMatch: false }
  }

  const currentTechs = extractTechnologies(current)
  const currentCats = extractCategories(current.categories)

  const keywordPool: Array<{ normalized: string; display: string }> = []
  const seenKeywords = new Set<string>()
  for (const entry of [...currentTechs, ...currentCats]) {
    if (entry.normalized && entry.display && !seenKeywords.has(entry.normalized)) {
      seenKeywords.add(entry.normalized)
      keywordPool.push({ normalized: entry.normalized, display: entry.display })
    }
  }

  const scored: RankedRelatedPost<T>[] = posts.map((post) => {
    const postCats = extractCategories(post.categories)
    const matchedCategories: string[] = []
    const matchedCatKeys = new Set<string>()

    for (const pCat of postCats) {
      const match = currentCats.find((c) => matchesEntry(c, pCat))
      if (match) {
        const key = entryKey(pCat)
        if (!matchedCatKeys.has(key)) {
          matchedCatKeys.add(key)
          const label = pCat.display ?? match.display
          if (label) matchedCategories.push(label)
        }
      }
    }

    const haystack = `${post.title ?? ''} ${post.meta?.description ?? ''}`
    const matchedKeywords: string[] = []
    for (const kw of keywordPool) {
      if (containsKeyword(haystack, kw.normalized)) {
        matchedKeywords.push(kw.display)
      }
    }

    const score = matchedCatKeys.size * 5 + matchedKeywords.length * 3

    return {
      item: post,
      score,
      matchedCategories,
      matchedKeywords,
    }
  })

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
