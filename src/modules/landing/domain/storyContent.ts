import type { AppLocale } from '@/providers/Locale/shared'

export type ProblemReality = {
    index: string
    stageLabel: string
    title: string
    description: string
}

export type DiscernmentCard = {
    number: string
    eyebrow: string
    caption: string
    detail: string
    kind: 'rings' | 'switches' | 'scope' | 'tradeoffs' | 'bars'
}

export type WorkStep = {
    eyebrow: string
    description: string
}

export type LandingStoryContent = {
    hero: {
        greeting: string
        headlineLead: string
        headlineAccent: string
        subtitle: string
        primaryCta: { label: string; href: string }
        filterIdleLabel: string
        filterActiveLabel: string
        statusNoisy: string
        statusClear: string
        footnote: string
        trustLeft: string
        trustRight: string
        trustItems: string[]
    }
    problem: {
        chapterLeft: string
        chapterRight: string
        headingLead: string
        headingMuted: string
        dialHint: string
        realities: ProblemReality[]
    }
    discernment: {
        chapterLeft: string
        chapterRight: string
        title: string
        subtitle: string
        ctaLabel: string
        ctaHref: string
        cards: DiscernmentCard[]
    }
    work: {
        chapterLeft: string
        chapterRight: string
        title: string
        subtitle: string
        statusLive: string
        statusInDev: string
        allProjectsLabel: string
    }
    manifesto: {
        chapterLeft: string
        chapterRight: string
        statement: string
        steps: WorkStep[]
    }
    about: {
        chapterLeft: string
        chapterRight: string
        availability: string
        name: string
        role: string
        location: string
        photo: string
        paragraphs: string[]
        highlights: { label: string; value: string }[]
    }
    testimonials: {
        chapterLeft: string
        chapterRight: string
        title: string
        previousLabel: string
        nextLabel: string
    }
    closing: {
        titleLead: string
        titleMuted: string
        ctaLabel: string
        ctaNote: string
        email: string
        linkedin: string
        github: string
        wordmark: string
    }
}

const LINKS = {
    email: 'jcarlosbotero@gmail.com',
    linkedin: 'https://www.linkedin.com/in/juan-carlos-botero-3b202a6b/',
    github: 'https://github.com/Charlie7532',
} as const

const storyContentByLocale: Record<AppLocale, LandingStoryContent> = {
    en: {
        hero: {
            greeting: 'Juan Carlos Botero · AI Product & Tech Lead',
            headlineLead: "Most ideas don't fail from lack of code.",
            headlineAccent: 'They drown in noise.',
            subtitle:
                "Between AI hype, endless tools, and conflicting opinions, the hardest part isn't building. It's knowing what is actually worth building. I help founders and teams cut through the noise and turn vague concepts into real, working products.",
            primaryCta: { label: 'Start a conversation', href: '#contact' },
            filterIdleLabel: 'Filter the noise',
            filterActiveLabel: 'Signal locked',
            statusNoisy: 'RAW SIGNAL · UNFILTERED',
            statusClear: 'CLEAR PATH · READY TO BUILD',
            footnote: 'From vague concept to architecture, UI, and production. No hype.',
            trustLeft: 'WHERE I HELP',
            trustRight: 'END-TO-END OWNERSHIP',
            trustItems: [
                'Product Discernment',
                'AI Agents in Production',
                'System Architecture',
                'Fullstack Platforms',
                'UX & Craft',
                'Honest Roadmaps',
            ],
        },
        problem: {
            chapterLeft: '01 · THE PROBLEM',
            chapterRight: 'FROM NOISE TO CLARITY',
            headingLead: 'You have an idea worth building.',
            headingMuted: 'Not a clear path to start.',
            dialHint: 'Select a stage',
            realities: [
                {
                    index: '01',
                    stageLabel: 'Vague Idea',
                    title: 'Not knowing where to start',
                    description:
                        'You know the problem you want to solve, not which pieces belong in version one and which ones can wait.',
                },
                {
                    index: '02',
                    stageLabel: 'Cut the Hype',
                    title: 'AI demos hide what actually works',
                    description:
                        'Flashy demos are easy to record. Reliable systems in production require discernment to separate useful tools from noise.',
                },
                {
                    index: '03',
                    stageLabel: 'Honest Scope',
                    title: 'Building the wrong thing fast',
                    description:
                        'Speed without judgment just burns budget sooner. Saying no early protects both your timeline and your product.',
                },
                {
                    index: '04',
                    stageLabel: 'Real Product',
                    title: 'Nothing is impossible, only trade-offs',
                    description:
                        'Almost anything can be built. The real craft is balancing time, money, and impact so the right product actually ships.',
                },
            ],
        },
        discernment: {
            chapterLeft: '02 · DISCERNMENT',
            chapterRight: 'FIVE FILTERS · ONE CRAFT',
            title: 'Built with discernment.',
            subtitle:
                'Separating what moves the needle from what only sounds impressive. Every decision earns its place before a single line ships.',
            ctaLabel: 'See shipped work →',
            ctaHref: '#recent-work',
            cards: [
                {
                    number: '01',
                    eyebrow: 'SIGNAL OVER NOISE',
                    caption: 'Recognize the useful from the useless.',
                    detail: 'Cutting through trends, buzzwords, and unnecessary complexity to focus on what actually matters.',
                    kind: 'rings',
                },
                {
                    number: '02',
                    eyebrow: 'REAL AI, NOT HYPE',
                    caption: 'Not easily fooled by flashy demos.',
                    detail: 'Using AI where it creates real leverage, and plain, dependable engineering where it does not.',
                    kind: 'switches',
                },
                {
                    number: '03',
                    eyebrow: 'HONEST SCOPE',
                    caption: 'Cut the fat before writing code.',
                    detail: 'Trimming the extra 70% early saves months of wasted development.',
                    kind: 'scope',
                },
                {
                    number: '04',
                    eyebrow: 'REAL TRADE-OFFS',
                    caption: 'Nothing is impossible. Only time and budget.',
                    detail: 'Clear, transparent conversations about cost, speed, and quality.',
                    kind: 'tradeoffs',
                },
                {
                    number: '05',
                    eyebrow: 'IDEA TO PRODUCTION',
                    caption: 'From rough sketch to live product.',
                    detail: 'Architecture, interface, and deployment handled as one continuous system.',
                    kind: 'bars',
                },
            ],
        },
        work: {
            chapterLeft: '03 · PROOF',
            chapterRight: 'SHIPPED IN PRODUCTION',
            title: 'What discernment looks like shipped.',
            subtitle: 'Real products shaped from rough ideas into live systems.',
            statusLive: 'Live',
            statusInDev: 'In development',
            allProjectsLabel: 'Explore all projects →',
        },
        manifesto: {
            chapterLeft: '04 · HOW I WORK',
            chapterRight: 'CLARIFY · FILTER · SHIP',
            statement:
                'Most people get dazzled by the newest tool or the loudest AI demo. I care about what survives contact with real users. Bring me a vague idea, an honest budget, and a real problem, and we will strip away everything unnecessary until a real product stands in front of you.',
            steps: [
                {
                    eyebrow: 'CLARIFY',
                    description:
                        'We unpack the vague concept, test every assumption, and agree on what version one truly needs to prove.',
                },
                {
                    eyebrow: 'FILTER',
                    description:
                        'We choose the simplest architecture that holds up, using AI only where it earns its keep and cutting everything else.',
                },
                {
                    eyebrow: 'SHIP',
                    description:
                        'We build end-to-end with crisp UX, strict verification, and honest trade-offs until real users have it in their hands.',
                },
            ],
        },
        about: {
            chapterLeft: '05 · THE BUILDER',
            chapterRight: 'WHO YOU WORK WITH',
            availability: 'Available for select builds',
            name: 'Hi, I am Juan Carlos.',
            role: 'AI Product & Tech Lead (also known as Charlie)',
            location: 'Orlando, Florida, United States',
            photo: '/photos/image.png',
            paragraphs: [
                'My background sits across product design, automation, manufacturing, and fullstack software. Working across both physical systems and digital platforms trained me to spot what actually works in the real world versus what only looks good in a slide deck.',
                'Today I lead teams where engineers and AI agents work side by side. When you bring me into a project, you get an honest technical partner who will tell you what to cut, what to build first, and how to turn a rough concept into a real product without burning time or budget.',
            ],
            highlights: [
                { label: 'Focus', value: 'AI Products & Fullstack Systems' },
                { label: 'Approach', value: 'Discernment, honest scope, end-to-end delivery' },
                { label: 'Languages', value: 'English & Spanish' },
            ],
        },
        testimonials: {
            chapterLeft: '06 · TRUST',
            chapterRight: 'PEOPLE I HAVE BUILT WITH',
            title: 'What teams say after shipping together.',
            previousLabel: 'Previous testimonial',
            nextLabel: 'Next testimonial',
        },
        closing: {
            titleLead: 'Have a vague idea?',
            titleMuted: "Let's make it real.",
            ctaLabel: 'Send me an email →',
            ctaNote: 'Honest scoping. Zero hype. Clear next steps.',
            wordmark: "It's all in the details.",
            ...LINKS,
        },
    },
    es: {
        hero: {
            greeting: 'Juan Carlos Botero · Líder Técnico y de Producto con IA',
            headlineLead: 'La mayoría de ideas no fallan por falta de código.',
            headlineAccent: 'Se ahogan en ruido.',
            subtitle:
                'Entre el hype de la IA, miles de herramientas y opiniones encontradas, lo más difícil no es programar. Es saber qué vale realmente la pena construir. Ayudo a fundadores y equipos a filtrar el ruido y convertir conceptos difusos en productos reales.',
            primaryCta: { label: 'Empecemos a hablar', href: '#contact' },
            filterIdleLabel: 'Filtrar el ruido',
            filterActiveLabel: 'Señal enfocada',
            statusNoisy: 'SEÑAL CRUDA · SIN FILTRAR',
            statusClear: 'RUTA CLARA · LISTO PARA CONSTRUIR',
            footnote: 'De idea difusa a arquitectura, interfaz y producción. Sin humo.',
            trustLeft: 'DÓNDE AYUDO',
            trustRight: 'DE PRINCIPIO A FIN',
            trustItems: [
                'Criterio de Producto',
                'Agentes de IA en Producción',
                'Arquitectura de Sistemas',
                'Plataformas Fullstack',
                'UX y Oficio',
                'Roadmaps Honestos',
            ],
        },
        problem: {
            chapterLeft: '01 · EL PROBLEMA',
            chapterRight: 'DEL RUIDO A LA CLARIDAD',
            headingLead: 'Tienes una idea que vale la pena.',
            headingMuted: 'Pero no una ruta clara para empezar.',
            dialHint: 'Elige una etapa',
            realities: [
                {
                    index: '01',
                    stageLabel: 'Idea Difusa',
                    title: 'No saber por dónde empezar',
                    description:
                        'Sabes el problema que quieres resolver, pero no qué piezas van en la versión uno y cuáles pueden esperar.',
                },
                {
                    index: '02',
                    stageLabel: 'Filtrar el Hype',
                    title: 'Las demos de IA esconden lo que sí funciona',
                    description:
                        'Grabar una demo llamativa es fácil. Llevar sistemas confiables a producción exige discernimiento para separar lo útil del ruido.',
                },
                {
                    index: '03',
                    stageLabel: 'Alcance Honesto',
                    title: 'Construir rápido lo equivocado',
                    description:
                        'La velocidad sin criterio solo quema presupuesto más rápido. Decir que no a tiempo protege tu tiempo y tu producto.',
                },
                {
                    index: '04',
                    stageLabel: 'Producto Real',
                    title: 'Nada es imposible, solo son decisiones',
                    description:
                        'Casi todo se puede construir. El verdadero oficio está en equilibrar tiempo, dinero e impacto para que el producto correcto salga a la luz.',
                },
            ],
        },
        discernment: {
            chapterLeft: '02 · DISCERNIMIENTO',
            chapterRight: 'CINCO FILTROS · UN OFICIO',
            title: 'Construido con criterio.',
            subtitle:
                'Separar lo que realmente aporta valor de lo que solo suena impresionante. Cada decisión se gana su lugar antes de escribir una sola línea.',
            ctaLabel: 'Ver proyectos reales →',
            ctaHref: '#recent-work',
            cards: [
                {
                    number: '01',
                    eyebrow: 'SEÑAL SOBRE RUIDO',
                    caption: 'Reconocer lo útil de lo inútil.',
                    detail: 'Cortar modas, tecnicismos vacíos y complejidad innecesaria para enfocarse en lo que sí importa.',
                    kind: 'rings',
                },
                {
                    number: '02',
                    eyebrow: 'IA REAL, SIN HUMO',
                    caption: 'No dejarse engañar por demos llamativas.',
                    detail: 'Usar IA donde realmente multiplica resultados, e ingeniería clásica y sólida donde funciona mejor.',
                    kind: 'switches',
                },
                {
                    number: '03',
                    eyebrow: 'ALCANCE HONESTO',
                    caption: 'Quitar lo que sobra antes de programar.',
                    detail: 'Recortar el 70% innecesario al inicio ahorra meses de desarrollo perdido.',
                    kind: 'scope',
                },
                {
                    number: '04',
                    eyebrow: 'DECISIONES CLARAS',
                    caption: 'Nada es imposible. Solo tiempo y presupuesto.',
                    detail: 'Conversaciones transparentes sobre costo, velocidad y calidad desde el primer día.',
                    kind: 'tradeoffs',
                },
                {
                    number: '05',
                    eyebrow: 'DE IDEA A PRODUCCIÓN',
                    caption: 'De un boceto difuso a un producto vivo.',
                    detail: 'Arquitectura, interfaz y despliegue trabajados como un solo sistema continuo.',
                    kind: 'bars',
                },
            ],
        },
        work: {
            chapterLeft: '03 · PRUEBA',
            chapterRight: 'EN PRODUCCIÓN',
            title: 'Así se ve el criterio cuando llega a producción.',
            subtitle: 'Productos reales llevados desde conceptos iniciales hasta sistemas en vivo.',
            statusLive: 'En vivo',
            statusInDev: 'En desarrollo',
            allProjectsLabel: 'Explorar todos los proyectos →',
        },
        manifesto: {
            chapterLeft: '04 · CÓMO TRABAJO',
            chapterRight: 'CLARIFICAR · FILTRAR · LANZAR',
            statement:
                'La mayoría se deslumbra con la herramienta más nueva o la demo de IA más ruidosa. A mí me importa lo que sobrevive al contacto con usuarios reales. Tráeme una idea difusa, un presupuesto honesto y un problema real, y vamos a quitar todo lo que sobra hasta que tengas un producto real frente a ti.',
            steps: [
                {
                    eyebrow: 'CLARIFICAR',
                    description:
                        'Desarmamos la idea difusa, cuestionamos cada supuesto y definimos qué necesita demostrar realmente la primera versión.',
                },
                {
                    eyebrow: 'FILTRAR',
                    description:
                        'Elegimos la arquitectura más simple que aguante el crecimiento, usando IA solo donde aporta valor real y cortando lo demás.',
                },
                {
                    eyebrow: 'LANZAR',
                    description:
                        'Construimos de principio a fin con buena UX, verificación estricta y decisiones honestas hasta ponerlo en manos de usuarios reales.',
                },
            ],
        },
        about: {
            chapterLeft: '05 · QUIÉN CONSTRUYE',
            chapterRight: 'CON QUIÉN TRABAJAS',
            availability: 'Disponible para proyectos selectos',
            name: 'Hola, soy Juan Carlos.',
            role: 'Líder Técnico y de Producto con IA (también conocido como Charlie)',
            location: 'Orlando, Florida, Estados Unidos',
            photo: '/photos/image.png',
            paragraphs: [
                'Mi experiencia cruza el diseño de productos, la automatización, la manufactura y el desarrollo fullstack. Trabajar tanto en sistemas físicos como en plataformas digitales me entrenó para distinguir lo que funciona en el mundo real de lo que solo se ve bien en una presentación.',
                'Hoy lidero equipos donde ingenieros y agentes de IA trabajan codo a codo. Cuando me sumas a un proyecto, cuentas con un socio técnico honesto que te dice qué recortar, qué construir primero y cómo llevar una idea difusa a un producto real sin quemar tiempo ni presupuesto.',
            ],
            highlights: [
                { label: 'Enfoque', value: 'Productos con IA y Sistemas Fullstack' },
                { label: 'Forma de trabajar', value: 'Criterio, alcance honesto y entrega de principio a fin' },
                { label: 'Idiomas', value: 'Español e Inglés' },
            ],
        },
        testimonials: {
            chapterLeft: '06 · CONFIANZA',
            chapterRight: 'PERSONAS CON LAS QUE HE CONSTRUIDO',
            title: 'Lo que dicen los equipos después de lanzar juntos.',
            previousLabel: 'Testimonio anterior',
            nextLabel: 'Siguiente testimonio',
        },
        closing: {
            titleLead: '¿Tienes una idea difusa?',
            titleMuted: 'Hagámosla realidad.',
            ctaLabel: 'Envíame un correo →',
            ctaNote: 'Alcance honesto. Cero humo. Próximos pasos claros.',
            wordmark: 'Todo está en los detalles.',
            ...LINKS,
        },
    },
}

export function getLandingStoryContent(locale: AppLocale = 'en'): LandingStoryContent {
    return storyContentByLocale[locale] ?? storyContentByLocale.en
}
