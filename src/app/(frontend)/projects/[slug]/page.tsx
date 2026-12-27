import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import { unstable_cache } from 'next/cache'
import React, { cache, ViewTransition } from 'react'

import { generateMeta } from '@/utilities/generateMeta'
import { getLocale } from '@/utilities/getLocale'
import type { AppLocale } from '@/providers/Locale/shared'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { ProjectHero } from '@/heros/ProjectHero'
import { ProjectArticle } from '@/components/ProjectArticle'
import { PostMorphReveal } from '@/components/PostMorphReveal'
import { BODY_REVEAL_DELAY_MS } from '@/utilities/transitionPreviewStore'
import PageClient from './page.client'

export async function generateStaticParams() {
    const payload = await getPayload({ config: configPromise })
    const projects = await payload.find({
        collection: 'projects',
        draft: false,
        limit: 1000,
        overrideAccess: false,
        pagination: false,
        select: { slug: true },
    })
    return projects.docs.map(({ slug }) => ({ slug }))
}

type Args = {
    params: Promise<{ slug?: string }>
}

export default async function ProjectPage({ params: paramsPromise }: Args) {
    const [{ isEnabled: draft }, locale, { slug = '' }] = await Promise.all([
        draftMode(),
        getLocale(),
        paramsPromise,
    ])
    const url = '/projects/' + slug
    const project = await queryProjectBySlug({ slug, locale })

    if (!project) return <PayloadRedirects url={url} />

    return (
        <ViewTransition
            enter="none"
            exit={{ 'nav-back': 'vt-detail-collapse', default: 'none' }}
            default="none"
        >
            <article className="pb-16">
                <PageClient />
                <PayloadRedirects disableNotFound url={url} />
                {draft && <LivePreviewListener />}
                <ProjectHero project={project} locale={locale} />
                <ViewTransition enter="vt-body-enter" default="none">
                    <PostMorphReveal
                        slug={project.slug}
                        delayMs={BODY_REVEAL_DELAY_MS}
                        duration={0.3}
                        yOffset={12}
                        exitClass="vt-detail-collapse"
                    >
                        <ProjectArticle project={project} />
                    </PostMorphReveal>
                </ViewTransition>
            </article>
        </ViewTransition>
    )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
    const [locale, { slug = '' }] = await Promise.all([getLocale(), paramsPromise])
    const project = await queryProjectBySlug({ slug, locale })
    return generateMeta({ doc: project })
}

async function fetchPublishedProjectBySlug(slug: string, locale: AppLocale) {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
        collection: 'projects',
        draft: false,
        limit: 1,
        locale,
        fallbackLocale: 'en',
        overrideAccess: false,
        pagination: false,
        depth: 3,
        where: { slug: { equals: slug } },
    })

    return result.docs?.[0] || null
}

const queryProjectBySlug = cache(async ({ slug, locale }: { slug: string; locale: AppLocale }) => {
    const { isEnabled: draft } = await draftMode()

    if (draft) {
        const payload = await getPayload({ config: configPromise })
        const result = await payload.find({
            collection: 'projects',
            draft: true,
            limit: 1,
            locale,
            fallbackLocale: 'en',
            overrideAccess: true,
            pagination: false,
            depth: 3,
            where: { slug: { equals: slug } },
        })
        return result.docs?.[0] || null
    }

    const getCached = unstable_cache(
        async () => fetchPublishedProjectBySlug(slug, locale),
        ['project-detail', slug, locale],
        {
            tags: ['projects', `project-${slug}`],
            revalidate: 300,
        },
    )

    return getCached()
})
