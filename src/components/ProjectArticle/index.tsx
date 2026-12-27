'use client'

import React, { ViewTransition } from 'react'
import RichText from '@/components/RichText'
import TableOfContents from '@/components/TableOfContents'
import { TechStackBlock } from '@/blocks/TechStack/Component'
import { Media } from '@/components/Media'
import { NeuDivider } from '@/components/ui/neu'
import { formatDateTime } from '@/utilities/formatDateTime'
import {
    getProjectHeroTransitionName,
    HERO_IMAGE_SHARE,
} from '@/utilities/viewTransitions'
import { cn } from '@/utilities/ui'
import { useLocale } from '@/providers/Locale'

interface ProjectArticleProps {
    project: any
}

const difficultyLabel: Record<string, string> = {
    '1': '1 / 5',
    '2': '2 / 5',
    '3': '3 / 5',
    '4': '4 / 5',
    '5': '5 / 5',
}

export function ProjectArticle({ project }: ProjectArticleProps) {
    const { locale } = useLocale()
    const isEs = locale === 'es'
    const { content, startDate, duration, difficulty, heroStyle, heroImage, slug } = project

    const labels = isEs
        ? {
              details: 'Detalles',
              startDate: 'Fecha de inicio',
              duration: 'Duración',
              difficulty: 'Dificultad',
          }
        : {
              details: 'Details',
              startDate: 'Start date',
              duration: 'Duration',
              difficulty: 'Difficulty',
          }

    const showEditorialCover =
        heroStyle === 'editorial' && heroImage && typeof heroImage === 'object'
    const transitionName = getProjectHeroTransitionName(slug)
    const hasDetails = startDate || duration || difficulty
    const hasSidebar = content || hasDetails || showEditorialCover

    const editorialCoverInner = showEditorialCover ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.5rem]">
            <Media
                fill
                priority
                size="(max-width: 1024px) 100vw, 720px"
                imgClassName="object-cover object-top"
                resource={heroImage}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-[1.5rem] border-2 border-[var(--neu-bg)]/85 shadow-[inset_2px_2px_4px_var(--neu-shadow),inset_-1.5px_-1.5px_3px_var(--neu-light)]"
            />
        </div>
    ) : null

    return (
        <div className="flex flex-col items-center gap-4 pt-6">
            <div className="container">
                {/* Body + right sidebar */}
                <div
                    className={cn(
                        'mx-auto',
                        hasSidebar
                            ? 'flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_260px] lg:gap-10 max-w-[64rem]'
                            : 'max-w-[48rem]',
                    )}
                >
                    {/* ── Mobile TOC — above content, hidden on desktop ── */}
                    {content && hasSidebar && (
                        <div className="lg:hidden">
                            <TableOfContents position="right" />
                        </div>
                    )}

                    {/* Prose content */}
                    {(content || showEditorialCover) && (
                        <div className="lg:col-start-1 lg:row-start-1">
                            {showEditorialCover && editorialCoverInner && (
                                <div className="neu-raised mb-8 rounded-[2rem] p-3">
                                    <div className="neu-inset rounded-[1.5rem] p-0">
                                        {transitionName ? (
                                            <ViewTransition
                                                name={transitionName}
                                                share={HERO_IMAGE_SHARE}
                                                default="none"
                                            >
                                                {editorialCoverInner}
                                            </ViewTransition>
                                        ) : (
                                            editorialCoverInner
                                        )}
                                    </div>
                                </div>
                            )}
                            {content && (
                                <RichText
                                    data={content}
                                    enableGutter={false}
                                    extraBlockConverters={{
                                        techStack: ({ node }) => (
                                            <TechStackBlock
                                                projectTechnologies={project.technologies}
                                                {...(node.fields as any)}
                                            />
                                        ),
                                    }}
                                />
                            )}
                        </div>
                    )}

                    {/* ── Desktop sidebar: TOC + Details + My Role (sticky) ── */}
                    {hasSidebar && (
                        <aside className="hidden lg:flex lg:flex-col lg:gap-4 lg:sticky lg:top-24 self-start lg:col-start-2 lg:row-start-1">
                            {content && <TableOfContents position="right" />}

                            {(startDate || duration || difficulty) && (
                                <div className="neu-raised rounded-2xl p-5 flex flex-col gap-3">
                                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                                        {labels.details}
                                    </p>
                                    <NeuDivider />
                                    <div className="flex flex-col gap-2 text-sm">
                                        {startDate && (
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground shrink-0">{labels.startDate}</span>
                                                <time dateTime={startDate} className="text-right">
                                                    {formatDateTime(startDate)}
                                                </time>
                                            </div>
                                        )}
                                        {duration && (
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground shrink-0">{labels.duration}</span>
                                                <span className="text-right">{duration}</span>
                                            </div>
                                        )}
                                        {difficulty && (
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground shrink-0">{labels.difficulty}</span>
                                                <span className="text-right">
                                                    {difficultyLabel[difficulty] ?? difficulty}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </aside>
                    )}

                    {/* ── Mobile Details + My Role — below content, hidden on desktop ── */}
                    {hasDetails && (
                        <div className="lg:hidden flex flex-col gap-4">
                            {(startDate || duration || difficulty) && (
                                <div className="neu-raised rounded-2xl p-5 flex flex-col gap-3">
                                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                                        {labels.details}
                                    </p>
                                    <NeuDivider />
                                    <div className="flex flex-col gap-2 text-sm">
                                        {startDate && (
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground shrink-0">{labels.startDate}</span>
                                                <time dateTime={startDate} className="text-right">
                                                    {formatDateTime(startDate)}
                                                </time>
                                            </div>
                                        )}
                                        {duration && (
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground shrink-0">{labels.duration}</span>
                                                <span className="text-right">{duration}</span>
                                            </div>
                                        )}
                                        {difficulty && (
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground shrink-0">{labels.difficulty}</span>
                                                <span className="text-right">
                                                    {difficultyLabel[difficulty] ?? difficulty}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
