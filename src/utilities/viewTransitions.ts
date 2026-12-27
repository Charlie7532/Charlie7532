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

/**
 * Directional ViewTransition `share` presets:
 * - Forward (`nav-forward`): morph runs immediately (`0ms` delay).
 * - Back (`nav-back`): morph holds still during `0–200ms` while surrounding
 *   detail elements collapse and disappear, then glides back into the archive.
 * - Default (`none`): untyped Suspense reveals (`loading.tsx` -> `page.tsx`)
 *   never trigger a competing ViewTransition that would abort an in-flight morph.
 */
export const HERO_IMAGE_SHARE: { 'nav-forward': string; 'nav-back': string; default: string } = {
  'nav-forward': 'morph',
  'nav-back': 'morph-back',
  default: 'none',
}

export const HERO_TEXT_SHARE: { 'nav-forward': string; 'nav-back': string; default: string } = {
  'nav-forward': 'morph-text',
  'nav-back': 'morph-text-back',
  default: 'none',
}
