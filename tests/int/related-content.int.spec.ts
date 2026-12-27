import { describe, expect, it } from 'vitest'
import {
  rankRelatedPosts,
  rankRelatedProjects,
  type RelatedPostCandidate,
  type RelatedProjectCandidate,
} from '../../src/collections/Projects/domain/rules/relatedContentRules'

describe('rankRelatedProjects', () => {
  const current: RelatedProjectCandidate = {
    id: 1,
    slug: 'vr-arena',
    categories: [
      { id: 10, title: 'Software' },
      { id: 11, title: 'Technology' },
    ],
    populatedTechnologies: [
      { id: 't1', name: 'Next JS' },
      { id: 't2', name: 'PostgreSQL' },
      { id: 't3', name: 'Cloudflare' },
    ],
    startDate: '2024-02-29',
  }

  it('excludes the current project by id or slug', () => {
    const candidates: RelatedProjectCandidate[] = [
      { id: 1, slug: 'other-slug', populatedTechnologies: [{ name: 'Next JS' }] },
      { id: 99, slug: 'vr-arena', populatedTechnologies: [{ name: 'Next JS' }] },
      { id: 2, slug: 'nubi', populatedTechnologies: [{ name: 'Next JS' }] },
    ]

    const result = rankRelatedProjects(current, candidates, 3)
    expect(result.map((r) => r.item.slug)).toEqual(['nubi'])
  })

  it('ranks projects by shared technologies (+3) and categories (+2)', () => {
    const candidates: RelatedProjectCandidate[] = [
      {
        id: 2,
        slug: 'hardware-only',
        populatedTechnologies: [{ name: '3D Printing' }, { name: 'ESP 32' }],
        startDate: '2026-01-01',
      },
      {
        id: 3,
        slug: 'cat-match',
        categories: [{ id: 10, title: 'Software' }],
        populatedTechnologies: [{ name: 'Python' }],
        startDate: '2025-01-01',
      },
      {
        id: 4,
        slug: 'tech-and-cat-match',
        categories: [{ id: 10, title: 'Software' }],
        populatedTechnologies: [
          { id: 't1', name: 'Next JS' },
          { id: 't2', name: 'PostgreSQL' },
        ],
        startDate: '2023-01-01',
      },
    ]

    const result = rankRelatedProjects(current, candidates, 3)
    expect(result.map((r) => r.item.slug)).toEqual([
      'tech-and-cat-match',
      'cat-match',
      'hardware-only',
    ])
    expect(result[0].matchedTechnologies).toEqual(['Next JS', 'PostgreSQL'])
    expect(result[0].matchedCategories).toEqual(['Software'])
  })

  it('breaks ties with Jaccard overlap in favor of tighter stack matches', () => {
    const candidates: RelatedProjectCandidate[] = [
      {
        id: 2,
        slug: 'bloated-stack',
        populatedTechnologies: [
          { name: 'Next JS' },
          { name: 'PostgreSQL' },
          { name: 'Rust' },
          { name: 'Docker' },
          { name: 'Python' },
          { name: 'Redis' },
        ],
        startDate: '2025-05-01',
      },
      {
        id: 3,
        slug: 'focused-stack',
        populatedTechnologies: [{ name: 'Next JS' }, { name: 'PostgreSQL' }],
        startDate: '2022-01-01',
      },
    ]

    const result = rankRelatedProjects(current, candidates, 2)
    expect(result.map((r) => r.item.slug)).toEqual(['focused-stack', 'bloated-stack'])
    expect(result[0].score).toBeGreaterThan(result[1].score)
  })

  it('backfills up to limit by recency when fewer matches exist', () => {
    const candidates: RelatedProjectCandidate[] = [
      { id: 2, slug: 'older-unrelated', startDate: '2021-01-01' },
      { id: 3, slug: 'newer-unrelated', startDate: '2025-06-01' },
      { id: 4, slug: 'single-match', populatedTechnologies: [{ name: 'Cloudflare' }], startDate: '2020-01-01' },
    ]

    const result = rankRelatedProjects(current, candidates, 3)
    expect(result.map((r) => r.item.slug)).toEqual([
      'single-match',
      'newer-unrelated',
      'older-unrelated',
    ])
  })
})

describe('rankRelatedPosts', () => {
  const project: RelatedProjectCandidate = {
    id: 1,
    slug: 'agent-office',
    categories: [{ id: 20, title: 'Engineering' }],
    populatedTechnologies: [{ name: 'AI' }, { name: 'TypeScript' }, { name: 'C++' }],
  }

  it('ranks category matches (+5) above keyword matches (+3) and respects word boundaries', () => {
    const posts: RelatedPostCandidate[] = [
      {
        id: 101,
        slug: 'unrelated-post',
        title: 'Air quality and daily habits', // should NOT match "AI" inside "Air"
        meta: { description: 'A plain lifestyle post.' },
        publishedAt: '2026-12-01',
      },
      {
        id: 102,
        slug: 'keyword-match',
        title: 'Shipping AI Products Faster',
        meta: { description: 'Lessons learned building with TypeScript.' },
        publishedAt: '2025-01-01',
      },
      {
        id: 103,
        slug: 'category-match',
        title: 'System Design Notes',
        categories: [{ id: 20, title: 'Engineering' }],
        publishedAt: '2024-01-01',
      },
    ]

    const result = rankRelatedPosts(project, posts, 2)
    expect(result.hasDirectMatch).toBe(true)
    expect(result.items.map((r) => r.item.slug)).toEqual(['keyword-match', 'category-match'])
    expect(result.items[0].matchedKeywords).toEqual(['AI', 'TypeScript'])
    expect(result.items[0].score).toBe(6)
    expect(result.items[1].matchedCategories).toEqual(['Engineering'])
    expect(result.items[1].score).toBe(5)

    // Verify false-positive boundary check directly
    const unrelatedOnly = rankRelatedPosts(project, [posts[0]], 1)
    expect(unrelatedOnly.hasDirectMatch).toBe(false)
    expect(unrelatedOnly.items[0].matchedKeywords).toEqual([])
  })

  it('returns hasDirectMatch: false and backfills newest posts when nothing matches', () => {
    const posts: RelatedPostCandidate[] = [
      { id: 201, slug: 'older', title: 'Packaging Design Basics', publishedAt: '2024-01-01' },
      { id: 202, slug: 'newer', title: 'Roasting Coffee at Home', publishedAt: '2026-01-01' },
      { id: 203, slug: 'oldest', title: 'Supply Chain Notes', publishedAt: '2023-01-01' },
    ]

    const result = rankRelatedPosts(project, posts, 2)
    expect(result.hasDirectMatch).toBe(false)
    expect(result.items.map((r) => r.item.slug)).toEqual(['newer', 'older'])
  })

  it('matches special-character technologies like C++ cleanly', () => {
    const posts: RelatedPostCandidate[] = [
      {
        id: 301,
        slug: 'embedded-cpp',
        title: 'Firmware tips in C++ for ESP32',
        publishedAt: '2026-01-01',
      },
    ]

    const result = rankRelatedPosts(project, posts, 1)
    expect(result.hasDirectMatch).toBe(true)
    expect(result.items[0].matchedKeywords).toEqual(['C++'])
  })
})
