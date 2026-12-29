'use client'

import React from 'react'
import { InteractiveWordmark } from '@/components/InteractiveWordmark'
import { NeuButton } from '@/components/ui/neu'
import { getLandingStoryContent } from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import { Reveal } from './primitives'

export const ClosingCapsule: React.FC = () => {
    const { locale } = useLocale()
    const { closing } = getLandingStoryContent(locale)

    return (
        <section id="contact" className="pt-12 pb-8 md:pt-20 md:pb-12">
            <div className="container">
                <Reveal>
                    <div className="neu-inset relative overflow-hidden rounded-[2.5rem] px-8 py-12 sm:rounded-full sm:px-14 sm:py-14 md:px-20 md:py-16">
                        {/* Subtle concentric rings echoing the hero motif on the right */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-16 top-1/2 hidden h-72 w-72 -translate-y-1/2 sm:block"
                        >
                            <div className="neu-raised absolute inset-0 rounded-full opacity-55" />
                            <div className="neu-raised absolute inset-[18%] rounded-full opacity-65" />
                            <div className="neu-raised absolute inset-[36%] rounded-full opacity-75" />
                        </div>

                        <div className="relative z-10 flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-3xl font-semibold tracking-tight leading-tight text-foreground md:text-4xl">
                                    {closing.titleLead}
                                    <br />
                                    <span className="text-muted">{closing.titleMuted}</span>
                                </h2>
                                <div className="mt-4 flex flex-wrap items-center gap-5 font-mono text-xs text-muted">
                                    <a
                                        href={`mailto:${closing.email}`}
                                        className="transition-colors hover:text-foreground"
                                    >
                                        {closing.email}
                                    </a>
                                    <a
                                        href={closing.linkedin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="transition-colors hover:text-foreground"
                                    >
                                        LinkedIn
                                    </a>
                                    <a
                                        href={closing.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="transition-colors hover:text-foreground"
                                    >
                                        GitHub
                                    </a>
                                </div>
                            </div>

                            <div className="flex flex-col items-start gap-2 sm:items-end">
                                <NeuButton
                                    variant="accent"
                                    size="lg"
                                    href={`mailto:${closing.email}`}
                                >
                                    {closing.ctaLabel}
                                </NeuButton>
                                <p className="font-mono text-[11px] text-muted/85">
                                    {closing.ctaNote}
                                </p>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </div>

            {/* Full-width light-reveal signature */}
            <InteractiveWordmark text={closing.wordmark} padding="lg" />
        </section>
    )
}
