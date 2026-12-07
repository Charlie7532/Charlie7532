import type { Metadata } from 'next/types'
import React from 'react'

import { ProjectsArchive } from '@/collections/Projects/interface/ProjectsArchive'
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
        <>
            <PageClient />
            <ProjectsArchive />
        </>
    )
}
