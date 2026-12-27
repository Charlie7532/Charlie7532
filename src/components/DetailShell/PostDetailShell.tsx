'use client'

import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import type { Post } from '@/payload-types'
import { PostHero } from '@/heros/PostHero'
import { getPostTransitionPreview } from '@/utilities/transitionPreviewStore'

type PostDetailShellContextValue = {
  hasShellHero: boolean
  hydratePost: (post: Post) => void
}

const PostDetailShellContext = createContext<PostDetailShellContextValue>({
  hasShellHero: false,
  hydratePost: () => {},
})

export const usePostDetailShell = (): PostDetailShellContextValue =>
  useContext(PostDetailShellContext)

const PostDetailShellInner: React.FC<{
  slug?: string
  children: React.ReactNode
}> = ({ slug, children }) => {
  const [heroPost, setHeroPost] = useState<Post | null>(() => getPostTransitionPreview(slug))

  const hasShellHero = Boolean(heroPost)

  const hydratePost = useCallback((fullPost: Post) => {
    setHeroPost((prev) => (prev ? { ...prev, ...fullPost } : prev))
  }, [])

  const contextValue = useMemo(
    () => ({ hasShellHero, hydratePost }),
    [hasShellHero, hydratePost],
  )

  useLayoutEffect(() => {
    if (typeof window !== 'undefined' && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [slug])

  return (
    <PostDetailShellContext.Provider value={contextValue}>
      <article className="pb-16">
        {heroPost && <PostHero post={heroPost} />}
        {children}
      </article>
    </PostDetailShellContext.Provider>
  )
}

/**
 * Persistent hero shell mounted by `posts/[slug]/layout.tsx`.
 * Keeps the preloaded `<PostHero>` mounted across `loading.tsx` -> `page.tsx`
 * so the forward shared-element ViewTransition never gets aborted or unmounted mid-flight.
 */
export const PostDetailShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const params = useParams<{ slug?: string }>()
  const slug = params?.slug

  return (
    <PostDetailShellInner key={slug ?? '__none__'} slug={slug}>
      {children}
    </PostDetailShellInner>
  )
}

/**
 * Server-page bridge: hydrates the already-mounted shell hero in place when arriving
 * from an archive, or renders `<PostHero>` directly on SSR / cold URL visits.
 */
export const PostServerHeroBridge: React.FC<{ post: Post }> = ({ post }) => {
  const { hasShellHero, hydratePost } = usePostDetailShell()

  useEffect(() => {
    if (hasShellHero) {
      hydratePost(post)
    }
  }, [hasShellHero, hydratePost, post])

  if (hasShellHero) return null

  return <PostHero post={post} />
}
