import type { Metadata } from 'next/types'
import React, { ViewTransition } from 'react'

import { ProjectsArchive } from '@/collections/Projects/interface/ProjectsArchive'
import { InteractiveWordmark } from '@/components/InteractiveWordmark'
import { getLocale } from '@/utilities/getLocale'
import PageClient from './page.client'

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getLocale()
    if (locale === 'es') {
        return {
            title: 'Proyectos',
            description:
                'El archivo completo de proyectos que he construido a lo largo de los años — trabajo para clientes, plataformas y experimentos personales, cada uno con su caso de estudio.',
        }
    }

    return {
        title: 'Projects',
        description:
            'The complete archive of projects I’ve built over the years — client work, platforms and personal experiments, each with a full case study.',
    }
}

export default function ProjectsPage() {
    return (
        <ViewTransition
            enter={{ 'nav-back': 'vt-archive-enter', default: 'none' }}
            exit={{ 'nav-forward': 'vt-archive-exit', default: 'none' }}
            default="none"
        >
            <div>
                <PageClient />
                <ProjectsArchive />
                <InteractiveWordmark />
            </div>
        </ViewTransition>
    )
}
