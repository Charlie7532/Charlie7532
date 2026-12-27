/**
 * Deterministic view-transition-name helpers for shared-element morphs
 * across archive cards and detail hero views.
 *
 * Each slug is sanitized to match CSS `<custom-ident>` restrictions and
 * must be unique on any single rendered route.
 */
const sanitizeTransitionSlug = (slug: string): string =>
  slug.trim().replace(/[^a-zA-Z0-9_-]/g, '-')

const makeName = (prefix: string, slug?: string | null): string | undefined => {
  if (!slug) return undefined
  const clean = sanitizeTransitionSlug(slug)
  return clean ? `${prefix}-${clean}` : undefined
}

export const getProjectHeroTransitionName = (slug?: string | null): string | undefined =>
  makeName('project-hero', slug)

export const getProjectTitleTransitionName = (slug?: string | null): string | undefined =>
  makeName('project-title', slug)

export const getProjectSummaryTransitionName = (slug?: string | null): string | undefined =>
  makeName('project-summary', slug)

export const getProjectMetaTransitionName = (slug?: string | null): string | undefined =>
  makeName('project-meta', slug)

export const getPostHeroTransitionName = (slug?: string | null): string | undefined =>
  makeName('post-hero', slug)

export const getPostTitleTransitionName = (slug?: string | null): string | undefined =>
  makeName('post-title', slug)

export const getPostMetaTransitionName = (slug?: string | null): string | undefined =>
  makeName('post-meta', slug)
