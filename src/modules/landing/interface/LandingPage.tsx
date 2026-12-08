import React from 'react'
import {
    getFeaturedProjects,
    getTestimonials,
} from '@/modules/landing/application/getLandingData'
import { getLocale } from '@/utilities/getLocale'
import { StoryHero } from './components/StoryHero.client'
import { ProblemChapter } from './components/ProblemChapter.client'
import { DiscernmentBento } from './components/DiscernmentBento.client'
import { FeaturedProjectsClient } from './components/FeaturedProjects.client'
import { ScrollManifesto } from './components/ScrollManifesto.client'
import { BuilderChapter } from './components/BuilderChapter.client'
import { TestimonialsClient } from './components/Testimonials.client'
import { ClosingCapsule } from './components/ClosingCapsule.client'

/**
 * Landing page storytelling composition (server component).
 *
 * Flows as one continuous narrative:
 *   Hero (Noise -> Signal) -> 01 Problem -> 02 Discernment Bento
 *   -> 03 Proof (Featured Projects) -> 04 Scroll Manifesto
 *   -> 05 Trust (Testimonials) -> Closing Capsule.
 */
export const LandingPage: React.FC = async () => {
    const locale = await getLocale()

    const [projects, testimonials] = await Promise.all([
        getFeaturedProjects(6, locale),
        getTestimonials(locale),
    ])

    return (
        <main>
            <StoryHero />
            <ProblemChapter />
            <DiscernmentBento />
            <FeaturedProjectsClient projects={projects} />
            <ScrollManifesto />
            <BuilderChapter />
            <TestimonialsClient testimonials={testimonials} />
            <ClosingCapsule />
        </main>
    )
}
