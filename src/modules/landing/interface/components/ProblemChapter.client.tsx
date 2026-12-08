'use client'

import React, { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { getLandingStoryContent } from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import { ChapterHeader, Reveal } from './primitives'
import { cn } from '@/utilities/ui'

export const ProblemChapter: React.FC = () => {
    const { locale } = useLocale()
    const { problem } = getLandingStoryContent(locale)
    const reduce = useReducedMotion()
    const [activeIndex, setActiveIndex] = useState(0)

    const active = problem.realities[activeIndex] ?? problem.realities[0]!

    const cycleStage = () => {
        setActiveIndex((prev) => (prev + 1) % problem.realities.length)
    }

    return (
        <section id="problem" className="py-16 md:py-24">
            <div className="container">
                <ChapterHeader left={problem.chapterLeft} right={problem.chapterRight} />

                <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
                    {/* Left: Concentric neumorphic stage dial */}
                    <Reveal className="flex flex-col items-center lg:col-span-5">
                        <button
                            type="button"
                            onClick={cycleStage}
                            aria-label={`${active.index} ${active.stageLabel}`}
                            className="relative flex aspect-square w-full max-w-[360px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
                        >
                            {[0, 1, 2, 3].map((ringIdx) => {
                                const insetPercent = ringIdx * 11
                                const isActive = ringIdx === activeIndex
                                return (
                                    <motion.div
                                        key={ringIdx}
                                        initial={false}
                                        animate={{
                                            scale: isActive && !reduce ? 1.02 : 1,
                                        }}
                                        transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                                        style={{ inset: `${insetPercent}%` }}
                                        className={cn(
                                            'absolute rounded-full transition-all duration-300',
                                            isActive
                                                ? 'neu-raised ring-1 ring-[var(--accent)]/45'
                                                : 'neu-raised opacity-80',
                                        )}
                                    />
                                )
                            })}

                            {/* Center readout */}
                            <div className="neu-inset relative z-10 flex h-[44%] w-[44%] flex-col items-center justify-center rounded-full px-4 text-center">
                                <span className="font-mono text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                                    {active.index}
                                </span>
                                <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                                    {active.stageLabel}
                                </span>
                            </div>
                        </button>

                        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted/75">
                            {problem.dialHint}
                        </p>
                    </Reveal>

                    {/* Right: Editorial heading + 4 numbered realities */}
                    <div className="lg:col-span-7">
                        <Reveal>
                            <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl lg:text-4xl">
                                {problem.headingLead}{' '}
                                <span className="text-muted">{problem.headingMuted}</span>
                            </h2>
                        </Reveal>

                        <div className="mt-8 divide-y divide-border/50 border-t border-b border-border/50">
                            {problem.realities.map((item, idx) => {
                                const isActive = idx === activeIndex
                                return (
                                    <button
                                        key={item.index}
                                        type="button"
                                        onMouseEnter={() => setActiveIndex(idx)}
                                        onFocus={() => setActiveIndex(idx)}
                                        onClick={() => setActiveIndex(idx)}
                                        className={cn(
                                            'group flex w-full items-start gap-5 py-5 text-left transition-colors focus-visible:outline-none',
                                            isActive ? 'opacity-100' : 'opacity-75 hover:opacity-100',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-medium transition-all',
                                                isActive
                                                    ? 'neu-inset text-[var(--accent)]'
                                                    : 'neu-dial text-muted',
                                            )}
                                        >
                                            {item.index}
                                        </span>
                                        <div className="grid flex-1 gap-1.5 sm:grid-cols-12 sm:gap-4">
                                            <h3 className="text-base font-semibold text-foreground sm:col-span-5">
                                                {item.title}
                                            </h3>
                                            <p className="text-sm leading-relaxed text-muted sm:col-span-7">
                                                {item.description}
                                            </p>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
