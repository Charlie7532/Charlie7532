'use client'

import React, { ViewTransition } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import type { ProjectArchiveItem } from '@/collections/Projects/domain/models/archive'
import { ArchiveScrollBridge } from '@/components/ArchiveScrollBridge'
import { Media } from '@/components/Media'
import { getLandingStoryContent } from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import {
    getProjectHeroTransitionName,
    getProjectSummaryTransitionName,
    getProjectTitleTransitionName,
    HERO_IMAGE_SHARE,
    HERO_TEXT_SHARE,
} from '@/utilities/viewTransitions'
import {
    markForwardTransitionStart,
    saveArchiveOrigin,
    setActiveTransitionSlug,
    setProjectTransitionPreview,
} from '@/utilities/transitionPreviewStore'
import { useActiveTransitionSlug } from '@/utilities/useActiveTransitionSlug'
import { ChapterHeader, Reveal } from './primitives'

export type FeaturedProjectItem = ProjectArchiveItem

type Props = {
    projects: FeaturedProjectItem[]
}

/** No status badge — keeps project thumbnails clean and unobstructed */
const ProjectTile: React.FC<{
    project: FeaturedProjectItem
    index: number
}> = ({ project, index }) => {
    const reduce = useReducedMotion()
    const pathname = usePathname()
    const activeSlug = useActiveTransitionSlug()
    const isActive = Boolean(project.slug && activeSlug === project.slug)
    const image =
        project.heroImage && typeof project.heroImage !== 'number'
            ? project.heroImage
            : project.meta?.image && typeof project.meta.image !== 'number'
                ? project.meta.image
                : null

    const technologies = (project.populatedTechnologies ?? []).slice(0, 4)
    const transitionName = isActive ? getProjectHeroTransitionName(project.slug) : undefined
    const titleTransitionName = isActive ? getProjectTitleTransitionName(project.slug) : undefined
    const summaryTransitionName = isActive ? getProjectSummaryTransitionName(project.slug) : undefined

    const activateCard = () => {
        if (project.slug) {
            setActiveTransitionSlug(project.slug)
        }
    }

    const rememberCard = () => {
        activateCard()
        setProjectTransitionPreview(project)
        saveArchiveOrigin('projects', pathname, project.slug)
    }

    const handleCardClick = () => {
        rememberCard()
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
            {/* Subtle ~1.5mm stepped frame lip on top of the image for physical depth */}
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
                    prefetch={true}
                    transitionTypes={['nav-forward']}
                    onMouseEnter={activateCard}
                    onFocus={activateCard}
                    onPointerDown={rememberCard}
                    onClick={handleCardClick}
                    className="neu-raised group flex h-full flex-col overflow-hidden rounded-3xl p-4"
                >
                    {/* Recessed neumorphic well with a thin machined bezel frame resting over the image */}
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
                        {titleTransitionName ? (
                            <ViewTransition
                                name={titleTransitionName}
                                share={HERO_TEXT_SHARE}
                                default="none"
                            >
                                <h3 className="w-fit text-lg font-semibold text-foreground">
                                    {project.title}
                                </h3>
                            </ViewTransition>
                        ) : (
                            <h3 className="w-fit text-lg font-semibold text-foreground">
                                {project.title}
                            </h3>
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
                        {technologies.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2 pt-2">
                                {technologies.map(
                                    (tech) =>
                                        tech?.name && (
                                            <span
                                                key={tech.name}
                                                className="neu-chip px-3 py-1 font-mono text-[11px] text-muted"
                                            >
                                                {tech.name}
                                            </span>
                                        ),
                                )}
                            </div>
                        )}
                    </div>
                </Link>
            </motion.div>
        </Reveal>
    )
}

export const FeaturedProjectsClient: React.FC<Props> = ({ projects }) => {
    const { locale } = useLocale()
    const { work } = getLandingStoryContent(locale)

    if (!projects.length) return null

    return (
        <section id="recent-work" className="py-16 md:py-24">
            <ArchiveScrollBridge kind="projects" items={projects} />
            <div className="container">
                <ChapterHeader left={work.chapterLeft} right={work.chapterRight} />

                <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <Reveal className="max-w-2xl">
                        <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                            {work.title}
                        </h2>
                        <p className="mt-3 text-base text-muted">{work.subtitle}</p>
                    </Reveal>
                    <Reveal index={1}>
                        <Link
                            href="/projects"
                            className="neu-button inline-block rounded-full px-6 py-2.5 font-mono text-xs font-medium text-foreground"
                        >
                            {work.allProjectsLabel}
                        </Link>
                    </Reveal>
                </div>

                <ul className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                    {projects.map((project, i) => (
                        <ProjectTile
                            key={project.id}
                            project={project}
                            index={i}
                        />
                    ))}
                </ul>
            </div>
        </section>
    )
}
