'use client'

import React from 'react'
import RichText from '@/components/RichText'
import TableOfContents, { type TocPosition } from '@/components/TableOfContents'
import { ProgressiveContent } from '@/components/ProgressiveContent'
import { PostMorphReveal } from '@/components/PostMorphReveal'
import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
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
                    {post.relatedPosts && post.relatedPosts.length > 0 && (
                        <PostMorphReveal
                            slug={post.slug}
                            delayMs={SIDEBAR_REVEAL_DELAY_MS}
                            duration={0.42}
                            yOffset={16}
                            exitClass="vt-detail-collapse"
                        >
                            <RelatedPosts
                                className="mt-12 max-w-[52rem] mx-auto"
                                docs={post.relatedPosts.filter((post) => typeof post === 'object')}
                            />
                        </PostMorphReveal>
                    )}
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
                        <div className="lg:order-1">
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
                        </div>
                    )}
                    <div className={`max-w-[48rem] mx-auto lg:mx-0 ${tocPosition === 'left' ? 'lg:order-2' : ''}`}>
                        <ProgressiveContent slug={post.slug} exitClass="vt-detail-collapse">
                            <RichText data={post.content} enableGutter={false} />
                        </ProgressiveContent>
                    </div>
                    {tocPosition === 'right' && (
                        <div className="lg:order-2">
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
                        </div>
                    )}
                </div>
                {post.relatedPosts && post.relatedPosts.length > 0 && (
                    <PostMorphReveal
                        slug={post.slug}
                        delayMs={SIDEBAR_REVEAL_DELAY_MS}
                        duration={0.42}
                        yOffset={16}
                        exitClass="vt-detail-collapse"
                    >
                        <RelatedPosts
                            className="mt-12 max-w-[52rem] mx-auto"
                            docs={post.relatedPosts.filter((post) => typeof post === 'object')}
                        />
                    </PostMorphReveal>
                )}
            </div>
        </div>
    )
}
