import { describe, expect, it } from 'vitest'
import {
  rankRelatedPostsForPost,
  rankRelatedProjectsForPost,
  type PostWithManualRelated,
} from '../../src/collections/Posts/domain/rules/postRelatedContentRules'
import type {
  RelatedPostCandidate,
  RelatedProjectCandidate,
} from '../../src/collections/Projects/domain/rules/relatedContentRules'

describe('rankRelatedProjectsForPost', () => {
  it('ranks category matches (+5) and keyword technology hits (+3) with word boundaries', () => {
    const post: RelatedPostCandidate = {
      id: 7,
      slug: 'shipping-typescript-systems',
      title: 'Building resilient TypeScript and C++ tools',
      meta: { description: 'Lessons from real air quality sensors.' }, // should NOT match "AI" inside "air"
      categories: [{ id: 10, title: 'Software' }],
    }

    const projects: RelatedProjectCandidate[] = [
      {
        id: 1,
        slug: 'ai-false-positive',
        populatedTechnologies: [{ name: 'AI' }],
        startDate: '2026-01-01',
      },
      {
        id: 2,
        slug: 'firmware-cpp',
        populatedTechnologies: [{ name: 'C++' }],
        startDate: '2024-01-01',
      },
      {
        id: 3,
        slug: 'ts-software-app',
        categories: [{ id: 10, title: 'Software' }],
        populatedTechnologies: [{ name: 'TypeScript' }],
        startDate: '2023-01-01',
      },
    ]

    const result = rankRelatedProjectsForPost(post, projects, 3)
    expect(result.hasDirectMatch).toBe(true)
    expect(result.items.map((r) => r.item.slug)).toEqual([
      'ts-software-app',
      'firmware-cpp',
      'ai-false-positive',
    ])
    expect(result.items[0].score).toBe(8)
    expect(result.items[0].matchedCategories).toEqual(['Software'])
    expect(result.items[0].matchedTechnologies).toEqual(['TypeScript'])
    expect(result.items[1].score).toBe(3)
    expect(result.items[1].matchedTechnologies).toEqual(['C++'])
    expect(result.items[2].score).toBe(0)
    expect(result.items[2].matchedTechnologies).toEqual([])
  })

  it('returns hasDirectMatch: false and backfills newest projects when nothing overlaps', () => {
    const post: RelatedPostCandidate = {
      id: 8,
      slug: 'general-essay',
      title: 'Going from Idea to Market',
      meta: { description: 'Product validation steps.' },
    }

    const projects: RelatedProjectCandidate[] = [
      { id: 1, slug: 'older', startDate: '2022-01-01' },
      { id: 2, slug: 'newest', startDate: '2026-01-01' },
      { id: 3, slug: 'middle', startDate: '2024-01-01' },
    ]

    const result = rankRelatedProjectsForPost(post, projects, 2)
    expect(result.hasDirectMatch).toBe(false)
    expect(result.items.map((r) => r.item.slug)).toEqual(['newest', 'middle'])
  })
})

describe('rankRelatedPostsForPost', () => {
  it('excludes current post, prioritizes manual relatedPosts (+100), then shared categories (+5), then recency', () => {
    const current: PostWithManualRelated = {
      id: 1,
      slug: 'current-post',
      categories: [{ id: 10, title: 'Engineering' }],
      relatedPosts: [{ id: 4, slug: 'manual-pick' }],
    }

    const posts: RelatedPostCandidate[] = [
      { id: 1, slug: 'other-slug', publishedAt: '2026-12-01' },
      { id: 99, slug: 'current-post', publishedAt: '2026-12-01' },
      { id: 2, slug: 'newest-unrelated', publishedAt: '2026-06-01' },
      { id: 3, slug: 'category-match', categories: [{ id: 10, title: 'Engineering' }], publishedAt: '2024-01-01' },
      { id: 4, slug: 'manual-pick', publishedAt: '2022-01-01' },
    ]

    const result = rankRelatedPostsForPost(current, posts, 3)
    expect(result.hasDirectMatch).toBe(true)
    expect(result.items.map((r) => r.item.slug)).toEqual([
      'manual-pick',
      'category-match',
      'newest-unrelated',
    ])
    expect(result.items[0].isManual).toBe(true)
    expect(result.items[0].score).toBe(100)
    expect(result.items[1].matchedCategories).toEqual(['Engineering'])
    expect(result.items[1].score).toBe(5)
    expect(result.items[2].score).toBe(0)
  })

  it('returns hasDirectMatch: false and backfills newest posts when no manual or category matches exist', () => {
    const current: PostWithManualRelated = {
      id: 1,
      slug: 'current',
    }

    const posts: RelatedPostCandidate[] = [
      { id: 2, slug: 'old-post', publishedAt: '2023-01-01' },
      { id: 3, slug: 'new-post', publishedAt: '2026-01-01' },
    ]

    const result = rankRelatedPostsForPost(current, posts, 2)
    expect(result.hasDirectMatch).toBe(false)
    expect(result.items.map((r) => r.item.slug)).toEqual(['new-post', 'old-post'])
  })
})
