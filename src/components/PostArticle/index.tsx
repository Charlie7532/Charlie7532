'use client'

import React from 'react'
import RichText from '@/components/RichText'
import TableOfContents, { type TocPosition } from '@/components/TableOfContents'
import { ProgressiveContent } from '@/components/ProgressiveContent'
import { PostMorphReveal } from '@/components/PostMorphReveal'
import { SIDEBAR_REVEAL_DELAY_MS } from '@/utilities/transitionPreviewStore'
import type { Post } from '@/payload-types'

interface PostArticleProps {
    post: Post
    tocPosition?: TocPosition
}

export default function PostArticle({ post, tocPosition = 'none' }: PostArticleProps) {
    // Return simple layout when TOC is disabled
    if (tocPosition === 'none') {
        return (
            <div className="flex flex-col items-center gap-4 pt-8">
                <div className="container">
                    <div className="max-w-[48rem] mx-auto">
                        <ProgressiveContent slug={post.slug} exitClass="vt-detail-collapse">
                            <RichText data={post.content} enableGutter={false} />
                        </ProgressiveContent>
                    </div>
                </div>
            </div>
        )
    }

    // Layout with table of contents
    const gridCols = tocPosition === 'left' ? 'lg:grid-cols-[280px_1fr]' : 'lg:grid-cols-[1fr_280px]'
    const tocXOffset = tocPosition === 'left' ? -16 : 16
    const tocRotate = tocPosition === 'left' ? -1.1 : 1.1

    return (
        <div className="flex flex-col items-center gap-4 pt-8">
            <div className="container">
                <div className={`lg:grid ${gridCols} lg:gap-8 xl:gap-12`}>
                    {tocPosition === 'left' && (
                        <aside className="mb-8 lg:mb-0 lg:order-1 lg:sticky lg:top-24 lg:self-start">
                            <PostMorphReveal
                                slug={post.slug}
                                delayMs={SIDEBAR_REVEAL_DELAY_MS}
                                coldDelayMs={240}
                                duration={0.46}
                                xOffset={tocXOffset}
                                yOffset={14}
                                rotate={tocRotate}
                                exitClass="vt-sidebar-collapse"
                            >
                                <TableOfContents position="left" />
                            </PostMorphReveal>
                        </aside>
                    )}
                    <div className={`max-w-[48rem] mx-auto lg:mx-0 ${tocPosition === 'left' ? 'lg:order-2' : ''}`}>
                        <ProgressiveContent slug={post.slug} exitClass="vt-detail-collapse">
                            <RichText data={post.content} enableGutter={false} />
                        </ProgressiveContent>
                    </div>
                    {tocPosition === 'right' && (
                        <aside className="mt-8 lg:mt-0 lg:order-2 lg:sticky lg:top-24 lg:self-start">
                            <PostMorphReveal
                                slug={post.slug}
                                delayMs={SIDEBAR_REVEAL_DELAY_MS}
                                coldDelayMs={240}
                                duration={0.46}
                                xOffset={tocXOffset}
                                yOffset={14}
                                rotate={tocRotate}
                                exitClass="vt-sidebar-collapse"
                            >
                                <TableOfContents position="right" />
                            </PostMorphReveal>
                        </aside>
                    )}
                </div>
            </div>
        </div>
    )
}
