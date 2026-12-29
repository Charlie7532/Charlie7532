'use client'

import React, { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { getLandingStoryContent } from '@/modules/landing/domain/storyContent'
import { useLocale } from '@/providers/Locale'
import { cn } from '@/utilities/ui'

export type InteractiveWordmarkPadding = 'sm' | 'md' | 'lg'

export interface InteractiveWordmarkProps {
    /** Custom copy; defaults to the localized "It's all in the details." signature */
    text?: string
    /** Vertical breathing room around the wordmark. Defaults to 'md'. */
    padding?: InteractiveWordmarkPadding
    className?: string
}

const PADDING_CLASSES: Record<InteractiveWordmarkPadding, string> = {
    sm: 'py-6 md:py-10',
    md: 'mt-4 py-12 md:mt-8 md:py-20',
    lg: 'mt-10 py-20 md:mt-16 md:py-32',
}

export const InteractiveWordmark: React.FC<InteractiveWordmarkProps> = ({
    text,
    padding = 'md',
    className,
}) => {
    const { locale } = useLocale()
    const reduce = useReducedMotion()
    const boxRef = useRef<HTMLDivElement>(null)
    const [spot, setSpot] = useState({ x: -1000, y: -1000, nx: 0, ny: 0, active: false })

    const resolvedText = text ?? getLandingStoryContent(locale).closing.wordmark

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
            className={cn(
                'relative flex w-full select-none items-center justify-center overflow-hidden px-4',
                PADDING_CLASSES[padding],
                className,
            )}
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
                {resolvedText}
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
                    {resolvedText}
                </span>
            )}
        </div>
    )
}
