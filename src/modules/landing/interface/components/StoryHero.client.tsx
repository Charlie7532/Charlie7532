'use client'

import React, { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { NeuButton } from '@/components/ui/neu'
import { getLandingStoryContent } from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import { cn } from '@/utilities/ui'

type SignalNode = {
    id: number
    noisyX: number
    noisyY: number
    clearX: number
    clearY: number
    isSignal: boolean
}

const SIGNAL_NODES: SignalNode[] = [
    // 4 core signal nodes that lock into a clean inner diamond when filtered
    { id: 1, noisyX: 28, noisyY: 22, clearX: 50, clearY: 31, isSignal: true },
    { id: 2, noisyX: 78, noisyY: 30, clearX: 69, clearY: 50, isSignal: true },
    { id: 3, noisyX: 68, noisyY: 80, clearX: 50, clearY: 69, isSignal: true },
    { id: 4, noisyX: 22, noisyY: 70, clearX: 31, clearY: 50, isSignal: true },
    // 10 noise nodes that fade and recede when filtered
    { id: 5, noisyX: 16, noisyY: 38, clearX: 14, clearY: 35, isSignal: false },
    { id: 6, noisyX: 42, noisyY: 16, clearX: 40, clearY: 12, isSignal: false },
    { id: 7, noisyX: 63, noisyY: 18, clearX: 66, clearY: 14, isSignal: false },
    { id: 8, noisyX: 85, noisyY: 46, clearX: 88, clearY: 46, isSignal: false },
    { id: 9, noisyX: 82, noisyY: 68, clearX: 86, clearY: 70, isSignal: false },
    { id: 10, noisyX: 56, noisyY: 86, clearX: 58, clearY: 90, isSignal: false },
    { id: 11, noisyX: 35, noisyY: 84, clearX: 33, clearY: 88, isSignal: false },
    { id: 12, noisyX: 15, noisyY: 56, clearX: 12, clearY: 58, isSignal: false },
    { id: 13, noisyX: 47, noisyY: 44, clearX: 44, clearY: 18, isSignal: false },
    { id: 14, noisyX: 60, noisyY: 58, clearX: 80, clearY: 22, isSignal: false },
]

export const StoryHero: React.FC = () => {
    const { locale } = useLocale()
    const { hero } = getLandingStoryContent(locale)
    const reduce = useReducedMotion()
    const [filtered, setFiltered] = useState(false)
    const [pulseKey, setPulseKey] = useState(0)

    const toggleFilter = () => {
        setFiltered((prev) => !prev)
        setPulseKey((k) => k + 1)
    }

    return (
        <section className="relative pt-28 pb-14 md:pt-36 md:pb-20">
            <div className="container">
                <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
                    {/* Left editorial column */}
                    <div className="lg:col-span-6">
                        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                            {hero.greeting}
                        </p>

                        <h1 className="mt-5 text-4xl font-semibold tracking-tight leading-[1.06] text-foreground sm:text-5xl lg:text-[3.5rem]">
                            {hero.headlineLead}{' '}
                            <span className="text-muted">{hero.headlineAccent}</span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg">
                            {hero.subtitle}
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <NeuButton variant="accent" size="lg" href={hero.primaryCta.href}>
                                {hero.primaryCta.label}
                            </NeuButton>

                            <NeuButton
                                type="button"
                                size="lg"
                                onClick={toggleFilter}
                                aria-pressed={filtered}
                            >
                                <span
                                    className={cn(
                                        'h-2 w-2 rounded-full transition-colors duration-300',
                                        filtered ? 'bg-success' : 'bg-muted/60',
                                    )}
                                />
                                {filtered ? hero.filterActiveLabel : hero.filterIdleLabel}
                            </NeuButton>
                        </div>

                        <p className="mt-8 font-mono text-[11px] tracking-wide text-muted/80">
                            {hero.footnote}
                        </p>
                    </div>

                    {/* Right interactive tactile signal filter */}
                    <div className="flex flex-col items-center lg:col-span-6">
                        <button
                            type="button"
                            onClick={toggleFilter}
                            aria-label={filtered ? hero.filterActiveLabel : hero.filterIdleLabel}
                            className="group relative flex aspect-square w-full max-w-[430px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
                        >
                            {/* Concentric neumorphic ripple rings */}
                            <div className="neu-raised absolute inset-0 rounded-full opacity-80" />
                            <div className="neu-raised absolute inset-[12%] rounded-full opacity-90" />
                            <div className="neu-raised absolute inset-[25%] rounded-full" />
                            <div className="neu-inset absolute inset-[38%] rounded-full" />

                            {/* Expanding ripple pulse on toggle */}
                            {!reduce && pulseKey > 0 && (
                                <motion.div
                                    key={pulseKey}
                                    initial={{ scale: 0.3, opacity: 0.55 }}
                                    animate={{ scale: 1, opacity: 0 }}
                                    transition={{ duration: 0.9, ease: 'easeOut' }}
                                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--accent)]"
                                />
                            )}

                            {/* Connecting geometry SVG */}
                            <svg
                                viewBox="0 0 100 100"
                                className="pointer-events-none absolute inset-0 h-full w-full"
                                aria-hidden="true"
                            >
                                {/* Clean diamond lines when filtered */}
                                <motion.polygon
                                    points="50,31 69,50 50,69 31,50"
                                    fill="none"
                                    stroke="var(--accent)"
                                    strokeWidth="0.6"
                                    initial={false}
                                    animate={{ opacity: filtered ? 0.85 : 0 }}
                                    transition={{ duration: reduce ? 0 : 0.45 }}
                                />
                                {/* Subtle noisy cross-lines when unfiltered */}
                                <motion.path
                                    d="M 28 22 L 78 30 L 60 58 L 22 70 L 47 44 Z M 42 16 L 82 68 M 16 38 L 68 80"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="0.35"
                                    strokeDasharray="1.5 2"
                                    className="text-muted"
                                    initial={false}
                                    animate={{ opacity: filtered ? 0 : 0.35 }}
                                    transition={{ duration: reduce ? 0 : 0.35 }}
                                />
                            </svg>

                            {/* Interactive nodes */}
                            {SIGNAL_NODES.map((node) => (
                                <motion.span
                                    key={node.id}
                                    aria-hidden="true"
                                    initial={false}
                                    animate={{
                                        left: `${filtered ? node.clearX : node.noisyX}%`,
                                        top: `${filtered ? node.clearY : node.noisyY}%`,
                                        opacity: filtered ? (node.isSignal ? 1 : 0.14) : node.isSignal ? 0.8 : 0.45,
                                        scale: filtered ? (node.isSignal ? 1.15 : 0.65) : 1,
                                    }}
                                    transition={
                                        reduce
                                            ? { duration: 0 }
                                            : { type: 'spring', stiffness: 160, damping: 20 }
                                    }
                                    className={cn(
                                        'pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full',
                                        node.isSignal
                                            ? filtered
                                                ? 'h-3 w-3 bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]'
                                                : 'h-2.5 w-2.5 bg-foreground/70'
                                            : 'h-2 w-2 bg-muted/60',
                                    )}
                                />
                            ))}

                            {/* Center tactile core */}
                            <div className="neu-dial relative z-10 flex h-16 w-16 items-center justify-center transition-transform duration-300 group-hover:scale-105">
                                <span
                                    className={cn(
                                        'h-3 w-3 rounded-full transition-all duration-300',
                                        filtered
                                            ? 'bg-[var(--accent)] shadow-[0_0_14px_var(--accent)]'
                                            : 'bg-muted/50',
                                    )}
                                />
                            </div>
                        </button>

                        {/* Status pill below visual */}
                        <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                            {filtered ? hero.statusClear : hero.statusNoisy}
                        </p>
                    </div>
                </div>

                {/* Recessed capability / trust capsule strip */}
                <div className="mt-16 md:mt-20">
                    <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted/80">
                        <span>{hero.trustLeft}</span>
                        <span>{hero.trustRight}</span>
                    </div>
                    <div className="neu-inset flex flex-wrap items-center justify-around gap-x-8 gap-y-3 rounded-full px-6 py-4 md:px-10">
                        {hero.trustItems.map((item) => (
                            <span
                                key={item}
                                className="font-mono text-xs font-medium tracking-wide text-foreground/75"
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
