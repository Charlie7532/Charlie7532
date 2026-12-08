'use client'

import React, { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { NeuButton } from '@/components/ui/neu'
import { getLandingStoryContent } from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import { Reveal } from './primitives'

const InteractiveWordmark: React.FC<{ text: string }> = ({ text }) => {
    const reduce = useReducedMotion()
    const boxRef = useRef<HTMLDivElement>(null)
    const [spot, setSpot] = useState({ x: -1000, y: -1000, nx: 0, ny: 0, active: false })

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (reduce || !boxRef.current) return
        const rect = boxRef.current.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        // Normalized -1..1 from center for smooth directional shadow shift
        const nx = (x / rect.width - 0.5) * 2
        const ny = (y / rect.height - 0.5) * 2
        setSpot({ x, y, nx, ny, active: true })
    }

    const handlePointerLeave = () => {
        setSpot((prev) => ({ ...prev, active: false }))
    }

    // Directional vector opposite the cursor light source (stronger for sculpted 3D relief)
    const dx = -spot.nx * 12
    const dy = -spot.ny * 9

    const maskStyle: React.CSSProperties = {
        WebkitMaskImage: `radial-gradient(460px circle at ${spot.x}px ${spot.y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 45%, rgba(0,0,0,0) 82%)`,
        maskImage: `radial-gradient(460px circle at ${spot.x}px ${spot.y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 45%, rgba(0,0,0,0) 82%)`,
    }

    const fontSizeStyle: React.CSSProperties = {
        fontSize: 'clamp(2.25rem, 8.2vw, 11rem)',
    }

    const sculptedShadow = [
        // Tight crisp contact edge (carves the letter rim)
        `${(dx * 0.25).toFixed(1)}px ${(dy * 0.25).toFixed(1)}px 2px var(--neu-shadow)`,
        `${(-dx * 0.25).toFixed(1)}px ${(-dy * 0.25).toFixed(1)}px 2px var(--neu-light)`,
        // Mid sculpted bevel
        `${(dx * 0.7).toFixed(1)}px ${(dy * 0.7).toFixed(1)}px 10px var(--neu-shadow)`,
        `${(-dx * 0.65).toFixed(1)}px ${(-dy * 0.65).toFixed(1)}px 10px var(--neu-light)`,
        // Soft far light/shadow throw
        `${(dx * 1.4).toFixed(1)}px ${(dy * 1.4).toFixed(1)}px 24px var(--neu-shadow-soft)`,
        `${(-dx * 1.15).toFixed(1)}px ${(-dy * 1.15).toFixed(1)}px 20px var(--neu-light)`,
    ].join(', ')

    return (
        <div
            ref={boxRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            aria-hidden="true"
            className="relative mt-10 flex w-full select-none items-center justify-center overflow-hidden px-4 py-20 md:mt-16 md:py-32"
        >
            {/* Invisible spacer so the section keeps stable height; softly visible only when reduced-motion is enabled */}
            <span
                className="block whitespace-nowrap font-sans font-bold tracking-tighter leading-none text-background"
                style={{
                    ...fontSizeStyle,
                    opacity: reduce ? 0.55 : 0,
                    textShadow: reduce
                        ? '2px 2px 6px var(--neu-shadow-soft), -2px -2px 6px var(--neu-light)'
                        : 'none',
                }}
            >
                {text}
            </span>

            {/* Pure 3D sculpted light & shadow relief — zero stroke, revealed solely by cursor light */}
            {!reduce && (
                <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap font-sans font-bold tracking-tighter leading-none transition-opacity duration-500"
                    style={{
                        ...fontSizeStyle,
                        ...maskStyle,
                        opacity: spot.active ? 1 : 0,
                        color: 'var(--background)',
                        textShadow: sculptedShadow,
                    }}
                >
                    {text}
                </span>
            )}
        </div>
    )
}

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
            <InteractiveWordmark text={closing.wordmark} />
        </section>
    )
}
