'use client'

import React, { useEffect, ViewTransition } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'

import { Card, type CardPostData } from '@/components/Card'
import { Media } from '@/components/Media'
import { NeuDivider } from '@/components/ui/neu'
import { Reveal } from '@/components/ui/reveal'
import { useLocale } from '@/providers/Locale'
import type { ProjectArchiveItem } from '@/collections/Projects/domain/models/archive'
import type {
  RankedRelatedPost,
  RankedRelatedProject,
} from '@/collections/Projects/domain/rules/relatedContentRules'
import {
  markForwardTransitionStart,
  seedProjectTransitionPreviews,
  setProjectTransitionPreview,
} from '@/utilities/transitionPreviewStore'
import {
  getProjectHeroTransitionName,
  getProjectSummaryTransitionName,
  getProjectTitleTransitionName,
  HERO_IMAGE_SHARE,
  HERO_TEXT_SHARE,
} from '@/utilities/viewTransitions'
import { cn } from '@/utilities/ui'

type Props = {
  relatedProjects: RankedRelatedProject<ProjectArchiveItem>[]
  relatedPosts: RankedRelatedPost<CardPostData>[]
  hasDirectPostMatch: boolean
}

export const RelatedProjectTile: React.FC<{
  entry: RankedRelatedProject<ProjectArchiveItem>
  index: number
}> = ({ entry, index }) => {
  const { item: project, matchedTechnologies } = entry
  const reduce = useReducedMotion()

  const image =
    project.heroImage && typeof project.heroImage !== 'number'
      ? project.heroImage
      : project.meta?.image && typeof project.meta.image !== 'number'
        ? project.meta.image
        : null

  const client = project.populatedClients?.[0]?.name ?? null
  const matchedSet = new Set(matchedTechnologies.map((name) => name.trim().toLowerCase()))

  // Show up to 4 technology chips, prioritizing technologies shared with the current project
  const techNames = (project.populatedTechnologies ?? [])
    .map((tech) => tech?.name)
    .filter((name): name is string => Boolean(name))
  const orderedTechs = [
    ...techNames.filter((name) => matchedSet.has(name.trim().toLowerCase())),
    ...techNames.filter((name) => !matchedSet.has(name.trim().toLowerCase())),
  ].slice(0, 4)

  const transitionName = getProjectHeroTransitionName(project.slug)
  const titleTransitionName = getProjectTitleTransitionName(project.slug)
  const summaryTransitionName = getProjectSummaryTransitionName(project.slug)

  const rememberProject = () => {
    // Do NOT overwrite lastOriginByKind.projects so `← Projects` still returns to the archive
    setProjectTransitionPreview(project)
  }

  const handleClick = () => {
    rememberProject()
    markForwardTransitionStart(project.slug)
  }

  const coverFrame = (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
      {image ? (
        <Media
          resource={image}
          size="(max-width: 768px) 100vw, 33vw"
          fill
          imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-mono text-sm text-muted">
          {project.title}
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-xl border-2 border-[var(--neu-bg)]/85 shadow-[inset_2px_2px_4px_var(--neu-shadow),inset_-1.5px_-1.5px_3px_var(--neu-light)]"
      />
    </div>
  )

  return (
    <Reveal as="li" index={index} className="h-full">
      <motion.div
        className="h-full"
        whileHover={reduce ? undefined : { y: -6 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      >
        <Link
          href={`/projects/${project.slug}`}
          scroll={false}
          prefetch={true}
          transitionTypes={['nav-forward']}
          onPointerDown={rememberProject}
          onClick={handleClick}
          className="neu-raised group flex h-full flex-col overflow-hidden rounded-3xl p-4"
        >
          <div className="neu-inset rounded-2xl p-2">
            {transitionName ? (
              <ViewTransition name={transitionName} share={HERO_IMAGE_SHARE} default="none">
                {coverFrame}
              </ViewTransition>
            ) : (
              coverFrame
            )}
          </div>
          <div className="flex flex-1 flex-col p-4">
            {client && (
              <p className="mb-2 w-fit font-mono text-[11px] uppercase tracking-widest text-muted">
                {client}
              </p>
            )}
            {titleTransitionName ? (
              <ViewTransition name={titleTransitionName} share={HERO_TEXT_SHARE} default="none">
                <h3 className="w-fit text-lg font-semibold text-foreground">{project.title}</h3>
              </ViewTransition>
            ) : (
              <h3 className="w-fit text-lg font-semibold text-foreground">{project.title}</h3>
            )}
            {project.summary &&
              (summaryTransitionName ? (
                <ViewTransition
                  name={summaryTransitionName}
                  share={HERO_TEXT_SHARE}
                  default="none"
                >
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                    {project.summary}
                  </p>
                </ViewTransition>
              ) : (
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                  {project.summary}
                </p>
              ))}
            {orderedTechs.length > 0 && (
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {orderedTechs.map((name) => {
                  const isMatch = matchedSet.has(name.trim().toLowerCase())
                  return (
                    <span
                      key={name}
                      className={cn(
                        'neu-chip px-3 py-1 font-mono text-[11px]',
                        isMatch ? 'font-medium text-foreground' : 'text-muted',
                      )}
                    >
                      {name}
                    </span>
                  )
                })}
              </div>
            )}
          </div>
        </Link>
      </motion.div>
    </Reveal>
  )
}

export const ProjectRelatedContent: React.FC<Props> = ({
  relatedProjects,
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

  const projectsHeading = isEs ? 'Proyectos relacionados' : 'Related Projects'
  const projectsSubtitle = isEs
    ? 'Construidos con tecnologías y enfoques similares'
    : 'Built with similar technologies and focus areas'
  const allProjectsLabel = isEs ? 'Todos los proyectos' : 'All projects'

  const postsHeading = hasDirectPostMatch
    ? isEs
      ? 'Artículos relacionados'
      : 'Related Articles'
    : isEs
      ? 'Del blog'
      : 'From the Blog'
  const postsSubtitle = hasDirectPostMatch
    ? isEs
      ? 'Lecturas conectadas con este proyecto'
      : 'Writing connected to this project'
    : isEs
      ? 'Últimas ideas y artículos publicados'
      : 'Recent insights and essays'
  const allArticlesLabel = isEs ? 'Todos los artículos' : 'All articles'

  return (
    <ViewTransition exit={{ 'nav-back': 'vt-detail-collapse', default: 'none' }} default="none">
      <section className="mt-16">
        <div className="container">
          <div className="mx-auto max-w-[64rem]">
            <NeuDivider className="mb-14" />

            {relatedProjects.length > 0 && (
              <div>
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
                      entry={entry}
                      index={index}
                    />
                  ))}
                </ul>
              </div>
            )}

            {relatedPosts.length > 0 && (
              <div className={cn(relatedProjects.length > 0 && 'mt-16')}>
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
          </div>
        </div>
      </section>
    </ViewTransition>
  )
}
