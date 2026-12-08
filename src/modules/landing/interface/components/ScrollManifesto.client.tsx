'use client'

import React, { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { getLandingStoryContent } from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import { ChapterHeader, Reveal } from './primitives'

type ScrollWordProps = {
    word: string
    progress: MotionValue<number>
    start: number
    end: number
    reduced: boolean
}

const ScrollWord: React.FC<ScrollWordProps> = ({ word, progress, start, end, reduced }) => {
    const opacity = useTransform(progress, [start, end], [0.22, 1])

    if (reduced) {
        return <span className="inline-block text-foreground">{word}</span>
    }

    return (
        <motion.span style={{ opacity }} className="inline-block text-foreground">
            {word}
        </motion.span>
    )
}

export const ScrollManifesto: React.FC = () => {
    const { locale } = useLocale()
    const { manifesto } = getLandingStoryContent(locale)
    const reduce = Boolean(useReducedMotion())
    const containerRef = useRef<HTMLDivElement>(null)

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start 0.85', 'center 0.45'],
    })

    const words = manifesto.statement.split(' ')

    return (
        <section id="how-i-work" className="py-16 md:py-28">
            <div className="container">
                <ChapterHeader
                    left={manifesto.chapterLeft}
                    right={manifesto.chapterRight}
                />

                {/* Scroll-illuminated editorial manifesto */}
                <div ref={containerRef} className="max-w-4xl">
                    <p className="flex flex-wrap gap-x-[0.3em] gap-y-1 text-2xl font-medium tracking-tight leading-[1.35] sm:text-3xl md:text-4xl lg:text-[2.6rem] lg:leading-[1.28]">
                        {words.map((word, index) => {
                            const start = index / words.length
                            const end = Math.min(1, start + 1 / words.length + 0.06)
                            return (
                                <ScrollWord
                                    key={`${index}-${word}`}
                                    word={word}
                                    progress={scrollYProgress}
                                    start={start}
                                    end={end}
                                    reduced={reduce}
                                />
                            )
                        })}
                    </p>
                </div>

                {/* 3 crisp process columns */}
                <div className="mt-14 grid gap-8 border-t border-border/50 pt-10 md:mt-20 md:grid-cols-3 md:gap-10">
                    {manifesto.steps.map((step, i) => (
                        <Reveal key={step.eyebrow} index={i}>
                            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                                {step.eyebrow}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-foreground/80 md:text-base">
                                {step.description}
                            </p>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    )
}
