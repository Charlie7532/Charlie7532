'use client'

import React from 'react'
import RichText from '@/components/RichText'
import TableOfContents from '@/components/TableOfContents'
import { ProgressiveContent } from '@/components/ProgressiveContent'
import { PostMorphReveal } from '@/components/PostMorphReveal'
import { TechStackBlock } from '@/blocks/TechStack/Component'
import { NeuDivider } from '@/components/ui/neu'
import { formatDateTime } from '@/utilities/formatDateTime'
import {
    BODY_REVEAL_DELAY_MS,
    SIDEBAR_REVEAL_DELAY_MS,
} from '@/utilities/transitionPreviewStore'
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
    const { content, role, startDate, duration, difficulty } = project

    const labels = isEs
        ? {
              details: 'Detalles',
              role: 'Rol',
              startDate: 'Fecha de inicio',
              duration: 'Duración',
              difficulty: 'Dificultad',
          }
        : {
              details: 'Details',
              role: 'Role',
              startDate: 'Start date',
              duration: 'Duration',
              difficulty: 'Difficulty',
          }

    const hasCompactSpecs = Boolean(startDate || duration || difficulty)
    const hasDetails = Boolean(role || hasCompactSpecs)
    const hasSidebar = Boolean(content || hasDetails)

    const detailsCard = hasDetails ? (
        <div className="neu-raised rounded-2xl p-5 flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {labels.details}
            </p>
            <NeuDivider />
            {role && (
                <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                        {labels.role}
                    </span>
                    <span className="text-sm font-medium leading-snug text-foreground">
                        {role}
                    </span>
                </div>
            )}
            {role && hasCompactSpecs && <div className="border-t border-border/50" />}
            {hasCompactSpecs && (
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
            )}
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
                        <PostMorphReveal
                            slug={project.slug}
                            delayMs={BODY_REVEAL_DELAY_MS}
                            duration={0.42}
                            yOffset={14}
                            exitClass="vt-detail-collapse"
                            className="lg:hidden"
                        >
                            <TableOfContents position="right" />
                        </PostMorphReveal>
                    )}

                    {/* Prose content */}
                    {content && (
                        <div className="lg:col-start-1 lg:row-start-1">
                            <ProgressiveContent slug={project.slug} exitClass="vt-detail-collapse">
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
                            </ProgressiveContent>
                        </div>
                    )}

                    {/* ── Desktop sidebar: TOC + Details (sticky container stays untransformed) ── */}
                    {hasSidebar && (
                        <aside className="hidden lg:flex lg:flex-col lg:gap-4 lg:sticky lg:top-28 self-start lg:col-start-2 lg:row-start-1">
                            {content && (
                                <PostMorphReveal
                                    slug={project.slug}
                                    delayMs={SIDEBAR_REVEAL_DELAY_MS}
                                    coldDelayMs={240}
                                    duration={0.46}
                                    xOffset={16}
                                    yOffset={14}
                                    rotate={1.1}
                                    exitClass="vt-sidebar-collapse"
                                >
                                    <TableOfContents position="right" />
                                </PostMorphReveal>
                            )}
                            {detailsCard && (
                                <PostMorphReveal
                                    slug={project.slug}
                                    delayMs={SIDEBAR_REVEAL_DELAY_MS + 130}
                                    coldDelayMs={340}
                                    duration={0.46}
                                    xOffset={16}
                                    yOffset={18}
                                    rotate={-1.1}
                                    exitClass="vt-sidebar-collapse"
                                >
                                    {detailsCard}
                                </PostMorphReveal>
                            )}
                        </aside>
                    )}

                    {/* ── Mobile Details — below content, hidden on desktop ── */}
                    {detailsCard && (
                        <PostMorphReveal
                            slug={project.slug}
                            delayMs={SIDEBAR_REVEAL_DELAY_MS}
                            duration={0.42}
                            yOffset={14}
                            exitClass="vt-detail-collapse"
                            className="lg:hidden flex flex-col gap-4"
                        >
                            {detailsCard}
                        </PostMorphReveal>
                    )}
                </div>
            </div>
        </div>
    )
}
