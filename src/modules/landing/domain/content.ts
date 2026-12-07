import type { AppLocale } from '@/providers/Locale/shared'

/**
 * Landing page domain content.
 * Pure data — no framework imports. Edit here to update landing copy for each locale.
 */

export type RotatingHeadline = {
    prefix: string
    phrases: string[]
}

/**
 * Pinned scroll-story stages: Idea → Architecture → Production.
 * Each stage swaps the narrative panel while the photo stays pinned.
 */
export type StoryStage = {
    key: string
    eyebrow: string
    title: string
    description: string
    /** Lines rendered inside the stage's visual panel */
    panelLines: string[]
    /** Stage visual shown in the pinned frame (replace with AI-generated art later) */
    image: string
    imageAlt: string
}

export type StatItem = {
    value: number
    suffix: string
    label: string
}

export type PillarItem = {
    title: string
    description: string
}

export type LandingContent = {
    meta: {
        title: string
        description: string
        ogDescription: string
    }
    hero: {
        availability: string
        greeting: string
        headline: RotatingHeadline
        subtitle: string
        location: string
        photo: string
        scrollHint: string
        ctas: {
            primary: { label: string; href: string }
            secondary: { label: string; href: string }
        }
    }
    stats: StatItem[]
    storyStages: StoryStage[]
    featuredProjects: {
        eyebrow: string
        title: string
        subtitle: string
        statusLive: string
        statusInDev: string
        allProjectsLabel: string
    }
    philosophy: {
        eyebrow: string
        title: string
        paragraphs: string[]
        pillars: PillarItem[]
    }
    techStack: {
        eyebrow: string
        title: string
        subtitle: string
    }
    latestPosts: {
        eyebrow: string
        title: string
        subtitle: string
        allPostsLabel: string
    }
    testimonials: {
        eyebrow: string
        title: string
        subtitle: string
        previousLabel: string
        nextLabel: string
    }
    contact: {
        eyebrow: string
        title: string
        subtitle: string
        emailButton: string
        email: string
        linkedin: string
        github: string
    }
}

const CONTACT_LINKS = {
    email: 'jcarlosbotero@gmail.com',
    linkedin: 'https://www.linkedin.com/in/juan-carlos-botero-3b202a6b/',
    github: 'https://github.com/Charlie7532',
} as const

const landingContentByLocale: Record<AppLocale, LandingContent> = {
    en: {
        meta: {
            title: 'Juan Carlos Botero — AI Product & Tech Lead',
            description:
                'AI Product & Tech Lead building AI agents, digital product experiences, and fullstack platforms in production — leading teams where humans and AI work as one.',
            ogDescription:
                'Building AI agents, digital product experiences, and fullstack platforms in production.',
        },
        hero: {
            availability: 'Available for ambitious builds',
            greeting: "Hi, I'm Juan Carlos",
            headline: {
                prefix: 'I build',
                phrases: [
                    'AI agents that ship to production',
                    'digital product experiences',
                    'teams where humans & AI work as one',
                    'fullstack platforms end-to-end',
                ],
            },
            subtitle:
                'AI Product & Tech Lead — designing agent architectures, orchestrating tools and evals, and owning the technical roadmap from idea to production. Leading engineers and AI agents on the same team.',
            location: 'Orlando, Florida, United States',
            photo: '/photos/image.png',
            scrollHint: 'Scroll — from idea to production',
            ctas: {
                primary: { label: 'See my work', href: '#recent-work' },
                secondary: { label: 'Get in touch', href: '#contact' },
            },
        },
        stats: [
            { value: 30, suffix: '+', label: 'Shipped Projects' },
            { value: 20, suffix: '+', label: 'Happy Clients' },
            { value: 100, suffix: '%', label: 'Production Focus' },
        ],
        storyStages: [
            {
                key: 'idea',
                eyebrow: '01 · The Idea',
                title: 'Every product starts ambiguous',
                description:
                    'A rough problem, a sketch, a hypothesis. I take ambiguous problems and give them shape — scoping what matters and cutting what does not.',
                panelLines: [
                    '~ problem: leads are lost',
                    '~ sketch: visualize the job',
                    '~ hypothesis: seeing = closing',
                ],
                image: '/photos/stages/idea.svg',
                imageAlt: 'Sketch of an idea forming — lightbulb over rough wireframes',
            },
            {
                key: 'architecture',
                eyebrow: '02 · The Architecture',
                title: 'Agents, tools & evals — designed as a system',
                description:
                    'I design the agent architecture: orchestration, tool contracts, eval loops. Humans and AI agents on the same team, each doing what they do best.',
                panelLines: [
                    'user → agent → tools',
                    'evals: gating every release',
                    'humans: in the loop, by design',
                ],
                image: '/photos/stages/architecture.svg',
                imageAlt: 'Agent architecture diagram — user, agent, tools, memory, evals, ship',
            },
            {
                key: 'production',
                eyebrow: '03 · Production',
                title: 'Shipped, tested, running',
                description:
                    'Not a prototype — a system users rely on. Architecture and DevOps ownership to keep it fast, observable and alive.',
                panelLines: [
                    'deploy: green ✓',
                    'evals: passing ✓',
                    'users: converting ✓',
                ],
                image: '/photos/stages/production.svg',
                imageAlt: 'Production dashboard — deploys green, evals passing, users converting',
            },
        ],
        featuredProjects: {
            eyebrow: 'Work',
            title: 'Recent Work',
            subtitle: 'Agentic systems and platforms that ship — not just prototype.',
            statusLive: 'Live',
            statusInDev: 'In development',
            allProjectsLabel: 'All projects →',
        },
        philosophy: {
            eyebrow: 'Philosophy',
            title: 'Humans + AI, one team',
            paragraphs: [
                'I lead at the intersection of AI engineering and product: building agentic systems, LLM-powered tools, and fullstack platforms that ship.',
                'As Tech Lead and CTO-cofounder, I design agent architectures, orchestrate tools and evals, and own the technical roadmap from idea to production — leading both engineers and AI agents on the same team.',
                'I turn ambiguous problems into shipped, user-tested systems — with the architecture and DevOps ownership to keep them running.',
            ],
            pillars: [
                {
                    title: 'Agent Architectures',
                    description:
                        'Orchestration, tools, evals — agentic systems designed for production, not demos.',
                },
                {
                    title: 'Product Experiences',
                    description: 'Digital products where the AI feels natural, not bolted on.',
                },
                {
                    title: 'Hybrid Teams',
                    description:
                        'Engineers and AI agents working the same backlog, with the process to keep quality high.',
                },
            ],
        },
        techStack: {
            eyebrow: 'Toolbox',
            title: 'Capabilities',
            subtitle: 'The toolbox I reach for, from agent runtime to pixel.',
        },
        latestPosts: {
            eyebrow: 'Writing',
            title: 'Latest Posts',
            subtitle: 'Notes on agents, product, and building with hybrid teams.',
            allPostsLabel: 'All posts →',
        },
        testimonials: {
            eyebrow: 'Testimonials',
            title: "Don't just take it from me",
            subtitle: 'Let the voices of satisfaction speak for themselves.',
            previousLabel: 'Previous testimonial',
            nextLabel: 'Next testimonial',
        },
        contact: {
            eyebrow: 'Contact',
            title: "Let's build something that ships",
            subtitle:
                'Open to leading AI product teams, agentic platform builds, and ambitious digital experiences.',
            emailButton: 'Email me',
            ...CONTACT_LINKS,
        },
    },
    es: {
        meta: {
            title: 'Juan Carlos Botero — AI Product & Tech Lead',
            description:
                'AI Product & Tech Lead construyendo agentes de IA, experiencias de producto digital y plataformas fullstack en producción — liderando equipos donde humanos e IA trabajan como uno.',
            ogDescription:
                'Construyendo agentes de IA, experiencias de producto digital y plataformas fullstack en producción.',
        },
        hero: {
            availability: 'Disponible para proyectos ambiciosos',
            greeting: 'Hola, soy Juan Carlos',
            headline: {
                prefix: 'Construyo',
                phrases: [
                    'agentes de IA que llegan a producción',
                    'experiencias de producto digital',
                    'equipos donde humanos e IA trabajan como uno',
                    'plataformas fullstack de principio a fin',
                ],
            },
            subtitle:
                'AI Product & Tech Lead — diseñando arquitecturas de agentes, orquestando herramientas y evaluaciones, y liderando la hoja de ruta técnica desde la idea hasta producción. Dirigiendo ingenieros y agentes de IA en el mismo equipo.',
            location: 'Orlando, Florida, Estados Unidos',
            photo: '/photos/image.png',
            scrollHint: 'Desliza — de la idea a producción',
            ctas: {
                primary: { label: 'Ver mi trabajo', href: '#recent-work' },
                secondary: { label: 'Contáctame', href: '#contact' },
            },
        },
        stats: [
            { value: 30, suffix: '+', label: 'Proyectos Lanzados' },
            { value: 20, suffix: '+', label: 'Clientes Satisfechos' },
            { value: 100, suffix: '%', label: 'Enfoque en Producción' },
        ],
        storyStages: [
            {
                key: 'idea',
                eyebrow: '01 · La Idea',
                title: 'Todo producto empieza ambiguo',
                description:
                    'Un problema difuso, un boceto, una hipótesis. Tomo problemas ambiguos y les doy forma — definiendo lo que importa y descartando lo que no.',
                panelLines: [
                    '~ problema: se pierden oportunidades',
                    '~ boceto: visualizar el resultado',
                    '~ hipótesis: ver = cerrar',
                ],
                image: '/photos/stages/idea.svg',
                imageAlt: 'Boceto de una idea tomando forma — bombilla sobre wireframes iniciales',
            },
            {
                key: 'architecture',
                eyebrow: '02 · La Arquitectura',
                title: 'Agentes, herramientas y evals — diseñados como un sistema',
                description:
                    'Diseño la arquitectura de agentes: orquestación, contratos de herramientas y ciclos de evaluación. Humanos y agentes de IA en el mismo equipo, cada uno haciendo lo que mejor sabe.',
                panelLines: [
                    'usuario → agente → herramientas',
                    'evals: validando cada despliegue',
                    'humanos: en el ciclo, por diseño',
                ],
                image: '/photos/stages/architecture.svg',
                imageAlt: 'Diagrama de arquitectura de agentes — usuario, agente, herramientas, memoria, evals y despliegue',
            },
            {
                key: 'production',
                eyebrow: '03 · Producción',
                title: 'Lanzado, probado, en marcha',
                description:
                    'No es un prototipo — es un sistema en el que los usuarios confían. Arquitectura y DevOps para mantenerlo rápido, observable y vivo.',
                panelLines: [
                    'despliegue: en verde ✓',
                    'evals: aprobados ✓',
                    'usuarios: convirtiendo ✓',
                ],
                image: '/photos/stages/production.svg',
                imageAlt: 'Panel de producción — despliegues en verde, evaluaciones aprobadas y usuarios convirtiendo',
            },
        ],
        featuredProjects: {
            eyebrow: 'Trabajo',
            title: 'Trabajo Reciente',
            subtitle: 'Sistemas agénticos y plataformas en producción — no solo prototipos.',
            statusLive: 'En vivo',
            statusInDev: 'En desarrollo',
            allProjectsLabel: 'Todos los proyectos →',
        },
        philosophy: {
            eyebrow: 'Filosofía',
            title: 'Humanos + IA, un solo equipo',
            paragraphs: [
                'Lidero en la intersección entre la ingeniería de IA y el producto: construyendo sistemas agénticos, herramientas impulsadas por LLMs y plataformas fullstack que llegan a producción.',
                'Como Tech Lead y cofundador CTO, diseño arquitecturas de agentes, orquesto herramientas y evaluaciones, y lidero la hoja de ruta técnica desde la idea hasta producción — dirigiendo tanto a ingenieros como a agentes de IA en el mismo equipo.',
                'Convierto problemas ambiguos en sistemas lanzados y validados por usuarios — con la arquitectura y el DevOps necesarios para mantenerlos funcionando.',
            ],
            pillars: [
                {
                    title: 'Arquitecturas de Agentes',
                    description:
                        'Orquestación, herramientas y evaluaciones — sistemas agénticos diseñados para producción, no para demos.',
                },
                {
                    title: 'Experiencias de Producto',
                    description: 'Productos digitales donde la IA se siente natural, no forzada.',
                },
                {
                    title: 'Equipos Híbridos',
                    description:
                        'Ingenieros y agentes de IA trabajando el mismo backlog, con procesos que mantienen la calidad alta.',
                },
            ],
        },
        techStack: {
            eyebrow: 'Herramientas',
            title: 'Capacidades',
            subtitle: 'La caja de herramientas que uso, desde el runtime del agente hasta el píxel.',
        },
        latestPosts: {
            eyebrow: 'Artículos',
            title: 'Últimos Artículos',
            subtitle: 'Notas sobre agentes, producto y construcción con equipos híbridos.',
            allPostsLabel: 'Todos los artículos →',
        },
        testimonials: {
            eyebrow: 'Testimonios',
            title: 'No solo me creas a mí',
            subtitle: 'Deja que las voces de quienes han trabajado conmigo hablen por sí mismas.',
            previousLabel: 'Testimonio anterior',
            nextLabel: 'Siguiente testimonio',
        },
        contact: {
            eyebrow: 'Contacto',
            title: 'Construyamos algo que llegue a producción',
            subtitle:
                'Abierto a liderar equipos de producto con IA, plataformas agénticas y experiencias digitales ambiciosas.',
            emailButton: 'Envíame un correo',
            ...CONTACT_LINKS,
        },
    },
}

export function getLandingContent(locale: AppLocale = 'en'): LandingContent {
    return landingContentByLocale[locale] ?? landingContentByLocale.en
}

// Default English exports kept for backwards compatibility
export const heroContent = landingContentByLocale.en.hero
export const statsContent = landingContentByLocale.en.stats
export const heroStoryStages = landingContentByLocale.en.storyStages
export const philosophyContent = landingContentByLocale.en.philosophy
export const techStackContent = landingContentByLocale.en.techStack
export const contactContent = landingContentByLocale.en.contact
