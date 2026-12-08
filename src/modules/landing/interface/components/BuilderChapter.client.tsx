'use client'

import React from 'react'
import Image from 'next/image'
import { NeuChip } from '@/components/ui/neu'
import { getLandingStoryContent } from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import { ChapterHeader, Reveal } from './primitives'

export const BuilderChapter: React.FC = () => {
    const { locale } = useLocale()
    const { about } = getLandingStoryContent(locale)

    return (
        <section id="about" className="py-16 md:py-24">
            <div className="container">
                <ChapterHeader left={about.chapterLeft} right={about.chapterRight} />

                <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
                    {/* Portrait in raised neumorphic frame (lazy-loaded below the fold) */}
                    <Reveal className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-md">
                        <div className="neu-raised rounded-[2.5rem] p-4">
                            <div className="neu-inset overflow-hidden rounded-[2rem]">
                                <Image
                                    src={about.photo}
                                    alt="Juan Carlos Botero"
                                    width={640}
                                    height={800}
                                    sizes="(max-width: 1024px) 90vw, 420px"
                                    className="h-auto w-full object-cover"
                                />
                            </div>
                        </div>
                    </Reveal>

                    {/* Grounded bio & key details */}
                    <div className="pt-4 lg:col-span-7 lg:pt-0">
                        <Reveal>
                            <NeuChip mono dot="bg-success">
                                {about.availability}
                            </NeuChip>

                            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                                {about.name}
                            </h2>
                            <p className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-muted">
                                {about.role}
                            </p>
                        </Reveal>

                        <Reveal index={1} className="mt-6 space-y-4">
                            {about.paragraphs.map((paragraph, index) => (
                                <p
                                    key={index}
                                    className="text-base leading-relaxed text-foreground/85 md:text-lg"
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </Reveal>

                        <Reveal index={2}>
                            <dl className="mt-8 divide-y divide-border/50 border-t border-b border-border/50">
                                {about.highlights.map((item) => (
                                    <div
                                        key={item.label}
                                        className="grid gap-1 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
                                    >
                                        <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted sm:col-span-4">
                                            {item.label}
                                        </dt>
                                        <dd className="text-sm font-medium text-foreground sm:col-span-8">
                                            {item.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    )
}
