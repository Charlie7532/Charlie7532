'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { hasVisitedArchiveRoute } from '@/utilities/transitionPreviewStore'

/** Shared scroll-reveal variants */
export const revealVariants: Variants = {
    hidden: { opacity: 0, y: 32 },
    visible: (i: number = 0) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
    }),
}

export type RevealProps = {
    children: React.ReactNode
    className?: string
    /** Stagger index — each unit adds 0.1s delay */
    index?: number
    as?: 'div' | 'section' | 'article' | 'li' | 'span'
}

/**
 * Fades + slides content in when it scrolls into view.
 * Skips re-entry animation on already-visited archive routes so returning
 * via Back renders cards immediately at opacity 1 / y 0 (zero ViewTransition jump).
 * Respects prefers-reduced-motion.
 */
export const Reveal: React.FC<RevealProps> = ({ children, className, index = 0, as = 'div' }) => {
    const reduce = useReducedMotion()
    const pathname = usePathname()
    const skipReveal = Boolean(reduce) || hasVisitedArchiveRoute(pathname)
    const Comp = motion[as]
    return (
        <Comp
            className={className}
            custom={index}
            initial={skipReveal ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={revealVariants}
        >
            {children}
        </Comp>
    )
}
