'use client'

import React, { ViewTransition } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'

import { Media } from '@/components/Media'
import { Reveal } from '@/components/ui/reveal'
import { useLocale } from '@/providers/Locale'
import { formatMonthYear } from '@/utilities/formatDateTime'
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
    setProjectTransitionPreview,
} from '@/utilities/transitionPreviewStore'
import type { ProjectArchiveItem } from '../../domain/models/archive'

type Props = {
    projects: ProjectArchiveItem[]
}

const HeroTile: React.FC<{ project: ProjectArchiveItem; index: number }> = ({
    project,
    index,
}) => {
    const reduce = useReducedMotion()
    const pathname = usePathname()
    const { locale } = useLocale()
    const formattedDate = formatMonthYear(project.startDate, locale)
    const image =
        project.heroImage && typeof project.heroImage !== 'number'
            ? project.heroImage
            : project.meta?.image && typeof project.meta.image !== 'number'
                ? project.meta.image
                : null

    const client = project.populatedClients?.[0]?.name ?? null
    const technologies = (project.populatedTechnologies ?? []).slice(0, 6)
    const transitionName = getProjectHeroTransitionName(project.slug)
    const titleTransitionName = getProjectTitleTransitionName(project.slug)
    const summaryTransitionName = getProjectSummaryTransitionName(project.slug)

    const rememberCard = () => {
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
                    size="(max-width: 768px) 100vw, 50vw"
                    fill
                    priority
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
                    onPointerDown={rememberCard}
                    onClick={handleCardClick}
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
                    <div className="flex flex-1 flex-col p-5 md:p-6">
                        {(client || formattedDate) && (
                            <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-widest text-muted">
                                {client && <span className="truncate">{client}</span>}
                                {formattedDate && (
                                    <time dateTime={project.startDate ?? undefined} className="shrink-0">
                                        {formattedDate}
                                    </time>
                                )}
                            </div>
                        )}
                        {titleTransitionName ? (
                            <ViewTransition
                                name={titleTransitionName}
                                share={HERO_TEXT_SHARE}
                                default="none"
                            >
                                <h2 className="w-fit text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                                    {project.title}
                                </h2>
                            </ViewTransition>
                        ) : (
                            <h2 className="w-fit text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                                {project.title}
                            </h2>
                        )}
                        {project.summary &&
                            (summaryTransitionName ? (
                                <ViewTransition
                                    name={summaryTransitionName}
                                    share={HERO_TEXT_SHARE}
                                    default="none"
                                >
                                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted md:text-base">
                                        {project.summary}
                                    </p>
                                </ViewTransition>
                            ) : (
                                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted md:text-base">
                                    {project.summary}
                                </p>
                            ))}
                        {technologies.length > 0 && (
                            <div className="mt-5 flex flex-wrap gap-2 pt-1">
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

/** The two most recent projects, side by side. */
export const ProjectsHero: React.FC<Props> = ({ projects }) => {
    if (!projects.length) return null

    return (
        <ul className="grid gap-8 md:grid-cols-2">
            {projects.map((project, i) => (
                <HeroTile key={project.id} project={project} index={i} />
            ))}
        </ul>
    )
}
