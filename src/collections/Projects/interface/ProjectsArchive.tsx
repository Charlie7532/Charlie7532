import React from 'react'

import { NeuChip, NeuDivider } from '@/components/ui/neu'
import { Reveal } from '@/components/ui/reveal'
import { getLocale } from '@/utilities/getLocale'
import { getProjectsArchive } from '../application/useCases/getProjectsArchive'
import { GRID_OFFSET } from '../domain/models/archive'
import { ProjectsHero } from './components/ProjectsHero.client'
import { ProjectsGrid } from './components/ProjectsGrid.client'
import { ProjectsArchiveBridge } from './components/ProjectsArchiveBridge.client'

/**
 * Projects archive composition (server component).
 *
 * The application layer orders every published project (most recently
 * started first, unranked ones last). The two most recent projects get a
 * side-by-side hero row; the rest flows through the grid.
 */
export const ProjectsArchive: React.FC = async () => {
    const locale = await getLocale()
    const isEs = locale === 'es'
    const projects = await getProjectsArchive(locale)

    const heroProjects = projects.slice(0, GRID_OFFSET)
    const gridItems = projects.slice(GRID_OFFSET)

    return (
        <div className="pt-24 pb-24">
            <ProjectsArchiveBridge projects={projects} />
            <div className="container">
                <Reveal className="mx-auto mb-16 max-w-2xl text-center">
                    <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                        {isEs ? 'Proyectos' : 'Projects'}
                    </h1>
                    <p className="mt-4 text-base text-muted md:text-lg">
                        {isEs
                            ? 'Una colección de lo que he construido a lo largo de los años — desde trabajo para clientes hasta experimentos personales.'
                            : "A collection of things I've built over the years — from client work to personal experiments."}
                    </p>
                    <NeuDivider className="mx-auto mt-8 w-24" />
                </Reveal>

                <ProjectsHero projects={heroProjects} />

                {gridItems.length > 0 ? (
                    <div className="mt-24">
                        <Reveal className="mb-12 flex items-center justify-center gap-4">
                            <NeuDivider className="w-16" />
                            <NeuChip mono>
                                {isEs ? 'Más trabajo' : 'More work'}
                            </NeuChip>
                            <NeuDivider className="w-16" />
                        </Reveal>
                        <ProjectsGrid items={gridItems} />
                    </div>
                ) : projects.length === 0 ? (
                    <div className="neu-inset mx-auto max-w-xl rounded-3xl p-12 text-center">
                        <p className="font-mono text-sm text-muted">
                            {isEs ? 'Aún no hay proyectos publicados.' : 'No projects published yet.'}
                        </p>
                    </div>
                ) : null}
            </div>
        </div>
    )
}
