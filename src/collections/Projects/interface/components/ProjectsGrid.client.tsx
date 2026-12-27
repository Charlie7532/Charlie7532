'use client'

import React, { ViewTransition } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'

import { Media } from '@/components/Media'
import { NeuDivider } from '@/components/ui/neu'
import { Reveal } from '@/components/ui/reveal'
import { useLocale } from '@/providers/Locale'
import {
    getProjectHeroTransitionName,
    getProjectMetaTransitionName,
    getProjectSummaryTransitionName,
    getProjectTitleTransitionName,
} from '@/utilities/viewTransitions'
import { setProjectTransitionPreview } from '@/utilities/transitionPreviewStore'
import { GRID_OFFSET, type ProjectArchiveItem } from '../../domain/models/archive'

type Props = {
    /** Grid items from the server render, already ordered by the application layer. */
    items: ProjectArchiveItem[]
}

const ProjectTile: React.FC<{ project: ProjectArchiveItem; index: number }> = ({
    project,
    index,
}) => {
    const reduce = useReducedMotion()
    const image =
        project.heroImage && typeof project.heroImage !== 'number'
            ? project.heroImage
            : project.meta?.image && typeof project.meta.image !== 'number'
                ? project.meta.image
                : null

    const client = project.populatedClients?.[0]?.name ?? null
    const technologies = (project.populatedTechnologies ?? []).slice(0, 4)
    const transitionName = getProjectHeroTransitionName(project.slug)
    const titleTransitionName = getProjectTitleTransitionName(project.slug)
    const summaryTransitionName = getProjectSummaryTransitionName(project.slug)
    const metaTransitionName = getProjectMetaTransitionName(project.slug)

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
                    prefetch={true}
                    transitionTypes={['nav-forward']}
                    onPointerDown={() => setProjectTransitionPreview(project)}
                    onClick={() => setProjectTransitionPreview(project)}
                    className="neu-raised group flex h-full flex-col overflow-hidden rounded-3xl p-4"
                >
                    <div className="neu-inset rounded-2xl p-2">
                        {transitionName ? (
                            <ViewTransition name={transitionName} share="morph" default="none">
                                {coverFrame}
                            </ViewTransition>
                        ) : (
                            coverFrame
                        )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                        {client &&
                            (metaTransitionName ? (
                                <ViewTransition
                                    name={metaTransitionName}
                                    share="morph-text"
                                    default="none"
                                >
                                    <p className="mb-2 w-fit font-mono text-[11px] uppercase tracking-widest text-muted">
                                        {client}
                                    </p>
                                </ViewTransition>
                            ) : (
                                <p className="mb-2 w-fit font-mono text-[11px] uppercase tracking-widest text-muted">
                                    {client}
                                </p>
                            ))}
                        {titleTransitionName ? (
                            <ViewTransition
                                name={titleTransitionName}
                                share="morph-text"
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
                                    share="morph-text"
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

export const ProjectsGrid: React.FC<Props> = ({ items }) => {
    const { locale } = useLocale()
    if (!items.length) return null

    const total = items.length + GRID_OFFSET

    return (
        <div>
            <ul className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                {items.map((project, i) => (
                    <ProjectTile key={project.id} project={project} index={(i % 3) + 1} />
                ))}
            </ul>

            <Reveal className="mt-20 flex flex-col items-center gap-4">
                <NeuDivider className="w-24" />
                <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                    {locale === 'es'
                        ? `Fin del archivo · ${total} proyectos`
                        : `End of the archive · ${total} projects`}
                </p>
            </Reveal>
        </div>
    )
}
