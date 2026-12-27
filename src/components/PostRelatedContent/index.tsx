'use client'

import React, { useEffect, ViewTransition } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { Card, type CardPostData } from '@/components/Card'
import { RelatedProjectTile } from '@/components/ProjectRelatedContent'
import { NeuDivider } from '@/components/ui/neu'
import { Reveal } from '@/components/ui/reveal'
import { useLocale } from '@/providers/Locale'
import type { ProjectArchiveItem } from '@/collections/Projects/domain/models/archive'
import type {
  RankedRelatedPostForPost,
  RankedRelatedProjectForPost,
} from '@/collections/Posts/domain/rules/postRelatedContentRules'
import { seedProjectTransitionPreviews } from '@/utilities/transitionPreviewStore'
import { cn } from '@/utilities/ui'

type Props = {
  relatedProjects: RankedRelatedProjectForPost<ProjectArchiveItem>[]
  hasDirectProjectMatch: boolean
  relatedPosts: RankedRelatedPostForPost<CardPostData>[]
  hasDirectPostMatch: boolean
}

export const PostRelatedContent: React.FC<Props> = ({
  relatedProjects,
  hasDirectProjectMatch,
  relatedPosts,
  hasDirectPostMatch,
}) => {
  const { locale } = useLocale()
  const isEs = locale === 'es'

  useEffect(() => {
    if (relatedProjects.length > 0) {
      seedProjectTransitionPreviews(relatedProjects.map((entry) => entry.item))
    }
  }, [relatedProjects])

  if (!relatedProjects.length && !relatedPosts.length) return null

  const postsHeading = hasDirectPostMatch
    ? isEs
      ? 'Artículos relacionados'
      : 'Related Articles'
    : isEs
      ? 'Más artículos'
      : 'More Articles'
  const postsSubtitle = hasDirectPostMatch
    ? isEs
      ? 'Otras lecturas sobre temas similares'
      : 'Continue reading on similar topics'
    : isEs
      ? 'Explora otras historias y aprendizajes'
      : 'Explore more insights and essays'
  const allArticlesLabel = isEs ? 'Todos los artículos' : 'All articles'

  const projectsHeading = hasDirectProjectMatch
    ? isEs
      ? 'Proyectos relacionados'
      : 'Related Projects'
    : isEs
      ? 'Proyectos destacados'
      : 'Featured Projects'
  const projectsSubtitle = hasDirectProjectMatch
    ? isEs
      ? 'Trabajo práctico conectado con este artículo'
      : 'Real-world builds connected to this article'
    : isEs
      ? 'Algunos proyectos recientes que he construido'
      : 'Recent platforms and products I’ve built'
  const allProjectsLabel = isEs ? 'Todos los proyectos' : 'All projects'

  return (
    <ViewTransition exit={{ 'nav-back': 'vt-detail-collapse', default: 'none' }} default="none">
      <section className="mt-16">
        <div className="container">
          <div className="mx-auto max-w-[64rem]">
            <NeuDivider className="mb-14" />

            {relatedPosts.length > 0 && (
              <div>
                <Reveal className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                      {postsHeading}
                    </h2>
                    <p className="mt-1.5 text-sm text-muted">{postsSubtitle}</p>
                  </div>
                  <Link
                    href="/blogs"
                    className="inline-flex w-fit items-center gap-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <span>{allArticlesLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Reveal>

                <div className="grid gap-8 md:grid-cols-2">
                  {relatedPosts.map((entry, index) => (
                    <Reveal key={entry.item.slug ?? index} index={index} className="h-full">
                      <Card
                        doc={entry.item}
                        relationTo="posts"
                        showCategories
                        archiveOriginPath="/blogs"
                        className="h-full"
                      />
                    </Reveal>
                  ))}
                </div>
              </div>
            )}

            {relatedProjects.length > 0 && (
              <div className={cn(relatedPosts.length > 0 && 'mt-16')}>
                <Reveal className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                      {projectsHeading}
                    </h2>
                    <p className="mt-1.5 text-sm text-muted">{projectsSubtitle}</p>
                  </div>
                  <Link
                    href="/projects"
                    className="inline-flex w-fit items-center gap-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <span>{allProjectsLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Reveal>

                <ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {relatedProjects.map((entry, index) => (
                    <RelatedProjectTile
                      key={entry.item.id ?? entry.item.slug ?? index}
                      entry={{
                        item: entry.item,
                        score: entry.score,
                        matchedTechnologies: entry.matchedTechnologies,
                        matchedCategories: entry.matchedCategories,
                      }}
                      index={index}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    </ViewTransition>
  )
}
