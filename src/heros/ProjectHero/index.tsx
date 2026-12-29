'use client'

import React, { ViewTransition } from 'react'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, Github } from 'lucide-react'
import { Media } from '@/components/Media'
import { PostMorphReveal } from '@/components/PostMorphReveal'
import { NeuButton, NeuChip, NeuDivider } from '@/components/ui/neu'
import { formatDateTime } from '@/utilities/formatDateTime'
import {
    getArchiveOrigin,
    HERO_SECONDARY_DELAY_MS,
    HERO_STATS_DELAY_MS,
    markArchiveReturnPending,
} from '@/utilities/transitionPreviewStore'
import {
    getProjectHeroTransitionName,
    getProjectSummaryTransitionName,
    getProjectTitleTransitionName,
    HERO_IMAGE_SHARE,
    HERO_TEXT_SHARE,
} from '@/utilities/viewTransitions'
import { cn } from '@/utilities/ui'
import type { AppLocale } from '@/providers/Locale/shared'

type HeroStyle = 'split' | 'editorial' | 'fullbleed'

type MetaEntry = {
    label: string
    value: React.ReactNode
}

const SecondaryReveal: React.FC<{
    slug?: string | null
    delayMs?: number
    yOffset?: number
    duration?: number
    localeAnimate?: boolean
    localeFallIndex?: number
    localeEnterDelayMs?: number
    children: React.ReactNode
}> = ({
    slug,
    delayMs = HERO_SECONDARY_DELAY_MS,
    yOffset = 8,
    duration = 0.34,
    localeAnimate = true,
    localeFallIndex,
    localeEnterDelayMs,
    children,
}) => (
    <PostMorphReveal
        slug={slug}
        delayMs={delayMs}
        duration={duration}
        yOffset={yOffset}
        exitClass="vt-hero-secondary-out"
        localeAnimate={localeAnimate}
        localeFallIndex={localeFallIndex}
        localeEnterDelayMs={localeEnterDelayMs}
    >
        {children}
    </PostMorphReveal>
)

export const ProjectHero: React.FC<{ project: any; locale?: AppLocale }> = ({
    project,
    locale = 'en',
}) => {
    const {
        title,
        summary,
        heroImage,
        heroStyle: rawHeroStyle,
        completedAt,
        liveUrl,
        repoUrl,
        categories,
        slug,
        populatedClients,
        clients,
    } = project

    const isEs = locale === 'es'
    const hasHeroImage = Boolean(heroImage && typeof heroImage === 'object')
    const requestedStyle: HeroStyle =
        rawHeroStyle === 'editorial' || rawHeroStyle === 'fullbleed' || rawHeroStyle === 'split'
            ? rawHeroStyle
            : 'split'
    const heroStyle: HeroStyle =
        requestedStyle === 'fullbleed' && !hasHeroImage ? 'editorial' : requestedStyle

    const clientName: string | null =
        populatedClients?.[0]?.name ??
        (typeof clients?.[0] === 'object' && clients?.[0] !== null ? clients[0].name : null)

    const transitionName = getProjectHeroTransitionName(slug)
    const titleTransitionName = getProjectTitleTransitionName(slug)
    const summaryTransitionName = getProjectSummaryTransitionName(slug)
    const origin = getArchiveOrigin('projects')
    const backHref = origin?.path ?? '/projects'
    const backLabel =
        origin?.path === '/'
            ? isEs
                ? 'Inicio'
                : 'Home'
            : isEs
                ? 'Proyectos'
                : 'Projects'
    const liveLabel = isEs ? 'Sitio en vivo' : 'Live site'
    const repoLabel = isEs ? 'Ver repositorio' : 'View repo'

    const metaEntries: MetaEntry[] = []
    if (clientName) {
        metaEntries.push({ label: isEs ? 'Cliente' : 'Client', value: clientName })
    }
    if (completedAt) {
        metaEntries.push({
            label: isEs ? 'Completado' : 'Completed',
            value: <time dateTime={completedAt}>{formatDateTime(completedAt)}</time>,
        })
    }

    const renderMetaRow = (inverted = false) =>
        metaEntries.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                {metaEntries.map((entry, idx) => (
                    <React.Fragment key={entry.label}>
                        {idx > 0 && (
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'hidden h-7 w-px sm:block',
                                    inverted ? 'bg-white/25' : 'bg-border/70',
                                )}
                            />
                        )}
                        <div className="flex flex-col gap-0.5">
                            <span
                                className={cn(
                                    'text-[10px] font-semibold uppercase tracking-widest',
                                    inverted ? 'text-white/65' : 'text-muted-foreground',
                                )}
                            >
                                {entry.label}
                            </span>
                            <span
                                className={cn(
                                    'text-sm font-semibold',
                                    inverted ? 'text-white' : 'text-foreground',
                                )}
                            >
                                {entry.value}
                            </span>
                        </div>
                    </React.Fragment>
                ))}
            </div>
        ) : null

    const renderCtas = (inverted = false) =>
        liveUrl || repoUrl ? (
            <div className="flex flex-wrap items-center gap-3">
                {liveUrl && (
                    <NeuButton variant="accent" size="sm" href={liveUrl} target="_blank">
                        <ExternalLink className="h-4 w-4" />
                        {liveLabel}
                    </NeuButton>
                )}
                {repoUrl &&
                    (inverted ? (
                        <a
                            href={repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
                        >
                            <Github className="h-4 w-4" />
                            {repoLabel}
                        </a>
                    ) : (
                        <NeuButton size="sm" href={repoUrl} target="_blank">
                            <Github className="h-4 w-4" />
                            {repoLabel}
                        </NeuButton>
                    ))}
            </div>
        ) : null

    const renderCategories = (inverted = false) =>
        categories && categories.length > 0 ? (
            <div className="flex flex-wrap gap-2">
                {categories.map((cat: any, i: number) => {
                    if (typeof cat !== 'object' || !cat) return null
                    if (inverted) {
                        return (
                            <span
                                key={i}
                                className="inline-flex items-center rounded-full border border-white/20 bg-white/12 px-3 py-1 font-mono text-[11px] text-white/95 backdrop-blur-md"
                            >
                                {cat.title}
                            </span>
                        )
                    }
                    return (
                        <NeuChip key={i} mono size="sm">
                            {cat.title}
                        </NeuChip>
                    )
                })}
            </div>
        ) : null

    const renderTitle = (className: string) => (
        <PostMorphReveal
            slug={slug}
            delayMs={0}
            yOffset={16}
            duration={0.4}
            localeOnly
            localeFallIndex={1}
            localeEnterDelayMs={45}
        >
            {titleTransitionName ? (
                <ViewTransition name={titleTransitionName} share={HERO_TEXT_SHARE} default="none">
                    <h1 className={cn('w-fit', className)}>{title}</h1>
                </ViewTransition>
            ) : (
                <h1 className={cn('w-fit', className)}>{title}</h1>
            )}
        </PostMorphReveal>
    )

    const renderSummary = (className: string) =>
        summary ? (
            <PostMorphReveal
                slug={slug}
                delayMs={0}
                yOffset={14}
                duration={0.4}
                localeOnly
                localeFallIndex={2}
                localeEnterDelayMs={95}
            >
                {summaryTransitionName ? (
                    <ViewTransition
                        name={summaryTransitionName}
                        share={HERO_TEXT_SHARE}
                        default="none"
                    >
                        <p className={className}>{summary}</p>
                    </ViewTransition>
                ) : (
                    <p className={className}>{summary}</p>
                )}
            </PostMorphReveal>
        ) : null

    const backLink = (inverted = false) => (
        <Link
            href={backHref}
            scroll={!origin}
            prefetch={true}
            transitionTypes={['nav-back']}
            onClick={() => markArchiveReturnPending('projects')}
            className={cn(
                'inline-flex w-fit items-center gap-1.5 text-sm font-medium transition-colors',
                inverted
                    ? 'text-white/80 hover:text-white'
                    : 'text-muted-foreground hover:text-foreground',
            )}
        >
            <ArrowLeft className="h-4 w-4" />
            <span>{backLabel}</span>
        </Link>
    )

    // ── Option 3: Full-Bleed Cinematic (Blog-Style) ──────────────────────────
    if (heroStyle === 'fullbleed') {
        const bgImage = (
            <div className="absolute inset-0">
                <Media
                    fill
                    priority
                    size="100vw"
                    imgClassName="object-cover object-top"
                    resource={heroImage}
                />
            </div>
        )

        return (
            <div className="relative -mt-[5.75rem] flex min-h-[540px] items-end overflow-hidden pt-[7rem] md:min-h-[620px]">
                {transitionName ? (
                    <ViewTransition name={transitionName} share={HERO_IMAGE_SHARE} default="none">
                        {bgImage}
                    </ViewTransition>
                ) : (
                    bgImage
                )}

                {/* Scrims fade in strictly after the expanding image settles */}
                <SecondaryReveal slug={slug} yOffset={0} duration={0.32} localeAnimate={false}>
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-32 bg-gradient-to-b from-black/55 to-transparent"
                    />
                </SecondaryReveal>
                <SecondaryReveal slug={slug} yOffset={0} duration={0.32} localeAnimate={false}>
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/92 via-black/55 to-black/15"
                    />
                </SecondaryReveal>

                <div className="container relative z-10 pb-8 md:pb-10">
                    <div className="mx-auto flex max-w-[64rem] flex-col gap-4">
                        <SecondaryReveal slug={slug} localeFallIndex={0} localeEnterDelayMs={0}>
                            <div className="flex flex-wrap items-center gap-3">
                                {backLink(true)}
                                {renderCategories(true)}
                            </div>
                        </SecondaryReveal>

                        {renderTitle(
                            'text-4xl font-bold tracking-tight text-white drop-shadow-sm md:text-5xl lg:text-6xl',
                        )}

                        {renderSummary(
                            'max-w-2xl text-base leading-relaxed text-white/85 md:text-lg',
                        )}

                        {(metaEntries.length > 0 || liveUrl || repoUrl) && (
                            <SecondaryReveal
                                slug={slug}
                                delayMs={HERO_STATS_DELAY_MS}
                                duration={0.36}
                                localeFallIndex={3}
                                localeEnterDelayMs={140}
                            >
                                <div className="mt-2 flex flex-wrap items-center justify-between gap-5">
                                    {renderMetaRow(true)}
                                    {renderCtas(true)}
                                </div>
                            </SecondaryReveal>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    // ── Option 2: Editorial (Compact header + full-width cover) ──────────────
    if (heroStyle === 'editorial') {
        const editorialCover = hasHeroImage ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.5rem]">
                <Media
                    fill
                    priority
                    size="(max-width: 1024px) 100vw, 1024px"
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
            <div className="container pt-6 pb-4 md:pt-8">
                <div className="mx-auto flex max-w-[64rem] flex-col gap-4">
                    <SecondaryReveal slug={slug} localeFallIndex={0} localeEnterDelayMs={0}>
                        <div className="flex flex-wrap items-center gap-3">
                            {backLink(false)}
                            {renderCategories(false)}
                        </div>
                    </SecondaryReveal>

                    {renderTitle('text-3xl font-bold tracking-tight md:text-5xl')}

                    {renderSummary(
                        'max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg',
                    )}

                    {(metaEntries.length > 0 || liveUrl || repoUrl) && (
                        <SecondaryReveal
                            slug={slug}
                            delayMs={HERO_STATS_DELAY_MS}
                            duration={0.36}
                            localeFallIndex={3}
                            localeEnterDelayMs={140}
                        >
                            <div className="mt-1 flex flex-wrap items-center justify-between gap-5">
                                {renderMetaRow(false)}
                                {renderCtas(false)}
                            </div>
                        </SecondaryReveal>
                    )}

                    {editorialCover && (
                        <div className="neu-raised mt-2 rounded-[2rem] p-3">
                            <div className="neu-inset rounded-[1.5rem] p-0">
                                {transitionName ? (
                                    <ViewTransition
                                        name={transitionName}
                                        share={HERO_IMAGE_SHARE}
                                        default="none"
                                    >
                                        {editorialCover}
                                    </ViewTransition>
                                ) : (
                                    editorialCover
                                )}
                            </div>
                        </div>
                    )}

                    <SecondaryReveal
                        slug={slug}
                        delayMs={HERO_STATS_DELAY_MS}
                        yOffset={0}
                        duration={0.36}
                        localeAnimate={false}
                    >
                        <div className="mt-3">
                            <NeuDivider />
                        </div>
                    </SecondaryReveal>
                </div>
            </div>
        )
    }

    // ── Option 1: Split Hero (Default — 2-Column Above the Fold) ────────────
    const splitCover = (
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.5rem]">
            <Media
                fill
                priority
                size="(max-width: 1024px) 100vw, 58vw"
                imgClassName="object-cover object-top"
                resource={heroImage}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-[1.5rem] border-2 border-[var(--neu-bg)]/85 shadow-[inset_2px_2px_4px_var(--neu-shadow),inset_-1.5px_-1.5px_3px_var(--neu-light)]"
            />
        </div>
    )

    return (
        <div className="container pt-6 pb-4 md:pt-8">
            <div className="mx-auto flex max-w-[64rem] flex-col gap-6">
                <div
                    className={cn(
                        'grid grid-cols-1 items-center gap-8 lg:gap-10',
                        hasHeroImage && 'lg:grid-cols-12',
                    )}
                >
                    <div
                        className={cn(
                            'flex flex-col gap-4',
                            hasHeroImage ? 'lg:col-span-5' : 'max-w-3xl',
                        )}
                    >
                        <SecondaryReveal slug={slug} localeFallIndex={0} localeEnterDelayMs={0}>
                            <div className="flex flex-col gap-3">
                                {backLink(false)}
                                {renderCategories(false)}
                            </div>
                        </SecondaryReveal>

                        {renderTitle('text-3xl font-bold tracking-tight md:text-5xl')}

                        {renderSummary('text-base leading-relaxed text-muted-foreground')}

                        {(metaEntries.length > 0 || liveUrl || repoUrl) && (
                            <SecondaryReveal
                                slug={slug}
                                delayMs={HERO_STATS_DELAY_MS}
                                duration={0.36}
                                localeFallIndex={3}
                                localeEnterDelayMs={140}
                            >
                                <div className="flex flex-col gap-4">
                                    {renderMetaRow(false)}
                                    {renderCtas(false)}
                                </div>
                            </SecondaryReveal>
                        )}
                    </div>

                    {hasHeroImage && (
                        <div className="lg:col-span-7">
                            <div className="neu-raised rounded-[2rem] p-3">
                                <div className="neu-inset rounded-[1.5rem] p-0">
                                    {transitionName ? (
                                        <ViewTransition
                                            name={transitionName}
                                            share={HERO_IMAGE_SHARE}
                                            default="none"
                                        >
                                            {splitCover}
                                        </ViewTransition>
                                    ) : (
                                        splitCover
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <SecondaryReveal
                    slug={slug}
                    delayMs={HERO_STATS_DELAY_MS}
                    yOffset={0}
                    duration={0.36}
                    localeAnimate={false}
                >
                    <div>
                        <NeuDivider />
                    </div>
                </SecondaryReveal>
            </div>
        </div>
    )
}
