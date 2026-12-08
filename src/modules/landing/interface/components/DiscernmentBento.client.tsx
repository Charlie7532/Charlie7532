'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { Plus, X } from 'lucide-react'
import {
    getLandingStoryContent,
    type DiscernmentCard,
} from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import { ChapterHeader, Reveal } from './primitives'
import { cn } from '@/utilities/ui'

const RingsVisual: React.FC = () => {
    const [focused, setFocused] = useState(true)
    return (
        <button
            type="button"
            onClick={() => setFocused((v) => !v)}
            aria-label="Toggle signal focus"
            className="relative flex h-44 w-44 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none"
        >
            <div className="neu-raised absolute inset-0 rounded-full" />
            <div className="neu-raised absolute inset-[16%] rounded-full" />
            <div className="neu-raised absolute inset-[32%] rounded-full" />
            <div className="neu-inset relative z-10 flex h-10 w-10 items-center justify-center rounded-full">
                <span
                    className={cn(
                        'h-3 w-3 rounded-full transition-all duration-300',
                        focused
                            ? 'bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]'
                            : 'bg-muted/40',
                    )}
                />
            </div>
        </button>
    )
}

const SwitchesVisual: React.FC = () => {
    const [active, setActive] = useState<boolean[]>([false, true, true, false])
    const toggle = (i: number) =>
        setActive((prev) => prev.map((v, idx) => (idx === i ? !v : v)))

    return (
        <div className="grid grid-cols-2 gap-4">
            {active.map((on, i) => (
                <button
                    key={i}
                    type="button"
                    onClick={() => toggle(i)}
                    aria-pressed={on}
                    aria-label={`Toggle filter ${i + 1}`}
                    className={cn(
                        'flex h-16 w-16 cursor-pointer items-center justify-center rounded-2xl transition-all duration-200 focus-visible:outline-none',
                        on ? 'neu-inset' : 'neu-raised hover:scale-[1.03]',
                    )}
                >
                    <span
                        className={cn(
                            'h-3 w-3 rounded-full transition-all duration-200',
                            on
                                ? 'bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]'
                                : 'bg-transparent',
                        )}
                    />
                </button>
            ))}
        </div>
    )
}

const ScopeVisual: React.FC = () => {
    const [mode, setMode] = useState<'cut' | 'keep'>('cut')
    return (
        <div className="flex items-center gap-6">
            <button
                type="button"
                onClick={() => setMode('keep')}
                aria-pressed={mode === 'keep'}
                aria-label="Keep essential scope"
                className={cn(
                    'flex h-14 w-14 cursor-pointer items-center justify-center rounded-full transition-all duration-200',
                    mode === 'keep' ? 'neu-inset text-[var(--accent)]' : 'neu-dial text-foreground/75',
                )}
            >
                <Plus className="h-5 w-5" />
            </button>
            <button
                type="button"
                onClick={() => setMode('cut')}
                aria-pressed={mode === 'cut'}
                aria-label="Cut unnecessary scope"
                className={cn(
                    'flex h-14 w-14 cursor-pointer items-center justify-center rounded-full transition-all duration-200',
                    mode === 'cut' ? 'neu-inset text-[var(--accent)]' : 'neu-dial text-foreground/75',
                )}
            >
                <X className="h-5 w-5" />
            </button>
        </div>
    )
}

const TradeoffsVisual: React.FC = () => {
    const reduce = useReducedMotion()
    const [balanced, setBalanced] = useState(true)
    return (
        <button
            type="button"
            onClick={() => setBalanced((v) => !v)}
            aria-pressed={balanced}
            aria-label="Toggle trade-off balance"
            className="neu-inset relative flex h-14 w-32 cursor-pointer items-center rounded-full p-2 focus-visible:outline-none"
        >
            <motion.span
                initial={false}
                animate={{ x: balanced ? 72 : 0 }}
                transition={
                    reduce
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 260, damping: 22 }
                }
                className="neu-dial flex h-10 w-10 items-center justify-center"
            >
                <span
                    className={cn(
                        'h-2.5 w-2.5 rounded-full transition-colors',
                        balanced ? 'bg-[var(--accent)]' : 'bg-muted/50',
                    )}
                />
            </motion.span>
        </button>
    )
}

const BarsVisual: React.FC = () => {
    const heights = [48, 62, 54, 72, 64, 82, 52]
    return (
        <div className="flex h-24 items-end gap-2.5">
            {heights.map((h, i) => (
                <div
                    key={i}
                    style={{ height: `${h}%` }}
                    className={cn(
                        'w-3.5 rounded-full transition-transform duration-300',
                        i === heights.length - 1
                            ? 'neu-inset flex items-start justify-center pt-1'
                            : 'neu-raised',
                    )}
                >
                    {i === heights.length - 1 && (
                        <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                    )}
                </div>
            ))}
        </div>
    )
}

const BentoVisual: React.FC<{ kind: DiscernmentCard['kind'] }> = ({ kind }) => {
    switch (kind) {
        case 'rings':
            return <RingsVisual />
        case 'switches':
            return <SwitchesVisual />
        case 'scope':
            return <ScopeVisual />
        case 'tradeoffs':
            return <TradeoffsVisual />
        case 'bars':
            return <BarsVisual />
    }
}

const BentoCard: React.FC<{ card: DiscernmentCard; index: number; tall?: boolean }> = ({
    card,
    index,
    tall = false,
}) => (
    <Reveal index={index} className="h-full">
        <div className="neu-raised flex h-full flex-col justify-between rounded-3xl p-6 md:p-7">
            {/* Top mono header */}
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                <span>{card.eyebrow}</span>
                <span>{card.number}</span>
            </div>

            {/* Center tactile visual */}
            <div
                className={cn(
                    'flex items-center justify-center',
                    tall ? 'my-10 min-h-[180px]' : 'my-8 min-h-[120px]',
                )}
            >
                <BentoVisual kind={card.kind} />
            </div>

            {/* Bottom crisp copy */}
            <div>
                <h3 className="text-base font-semibold text-foreground md:text-lg">
                    {card.caption}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{card.detail}</p>
            </div>
        </div>
    </Reveal>
)

export const DiscernmentBento: React.FC = () => {
    const { locale } = useLocale()
    const { discernment } = getLandingStoryContent(locale)

    const topRow = discernment.cards.slice(0, 2)
    const bottomRow = discernment.cards.slice(2, 5)

    return (
        <section id="discernment" className="py-16 md:py-24">
            <div className="container">
                <ChapterHeader
                    left={discernment.chapterLeft}
                    right={discernment.chapterRight}
                />

                {/* Asymmetric Lentic header: title left, subtitle + link right */}
                <div className="mb-12 grid items-end gap-6 md:grid-cols-12">
                    <Reveal className="md:col-span-7">
                        <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            {discernment.title}
                        </h2>
                    </Reveal>
                    <Reveal index={1} className="md:col-span-5">
                        <p className="text-sm leading-relaxed text-muted md:text-base">
                            {discernment.subtitle}
                        </p>
                        <Link
                            href={discernment.ctaHref}
                            className="mt-3 inline-flex items-center font-mono text-xs font-medium text-foreground underline-offset-4 hover:underline"
                        >
                            {discernment.ctaLabel}
                        </Link>
                    </Reveal>
                </div>

                {/* Top row: 2 wide tactile cards */}
                <div className="grid gap-6 md:grid-cols-2">
                    {topRow.map((card, i) => (
                        <BentoCard key={card.number} card={card} index={i} tall />
                    ))}
                </div>

                {/* Bottom row: 3 tactile cards */}
                <div className="mt-6 grid gap-6 md:grid-cols-3">
                    {bottomRow.map((card, i) => (
                        <BentoCard key={card.number} card={card} index={i + 2} />
                    ))}
                </div>
            </div>
        </section>
    )
}
