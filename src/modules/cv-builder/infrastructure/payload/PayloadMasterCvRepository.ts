import type { Payload } from 'payload'

import type {
  MasterCv,
  MasterCvEducation,
  MasterCvExperience,
  MasterCvLanguage,
  MasterCvProject,
  MasterCvSkillGroup,
} from '../../domain/models/cvModels'
import type {
  MasterCvRepository,
  SaveTailoredCvParams,
  SavedCvReference,
} from '../../domain/ports'
import { deduplicateStrings } from '../../domain/rules/atsScoringRules'

type AnyDoc = Record<string, any>

function formatYearMonth(dateValue: unknown): string | undefined {
  if (!dateValue || typeof dateValue !== 'string') return undefined
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return dateValue.slice(0, 7)
  const year = parsed.getUTCFullYear()
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function extractTechNames(techs: unknown): string[] {
  if (!Array.isArray(techs)) return []
  return techs
    .map((t) => {
      if (typeof t === 'string') return t
      if (t && typeof t === 'object' && 'name' in t && typeof t.name === 'string') return t.name
      return ''
    })
    .filter(Boolean)
}

function extractPlainTextFromLexicalNode(node: AnyDoc): string {
  if (!node || typeof node !== 'object') return ''
  if (typeof node.text === 'string') return node.text
  if (Array.isArray(node.children)) {
    return node.children.map(extractPlainTextFromLexicalNode).join('')
  }
  return ''
}

function extractLexicalExperience(details: unknown): {
  description?: string
  highlights: string[]
} {
  if (!details || typeof details !== 'object') return { highlights: [] }
  const root = (details as AnyDoc).root
  if (!root || !Array.isArray(root.children)) return { highlights: [] }

  const paragraphs: string[] = []
  const highlights: string[] = []

  const walk = (nodes: AnyDoc[]) => {
    for (const node of nodes) {
      if (!node || typeof node !== 'object') continue
      if (node.type === 'list' && Array.isArray(node.children)) {
        for (const item of node.children) {
          const text = extractPlainTextFromLexicalNode(item).replace(/\s+/g, ' ').trim()
          if (text) highlights.push(text)
        }
      } else if (node.type === 'paragraph') {
        const text = extractPlainTextFromLexicalNode(node).replace(/\s+/g, ' ').trim()
        if (text) paragraphs.push(text)
      } else if (Array.isArray(node.children)) {
        walk(node.children)
      }
    }
  }

  walk(root.children)
  return {
    description: paragraphs.length > 0 ? paragraphs.join('\n') : undefined,
    highlights,
  }
}

function parseCommaSkills(raw: unknown): string[] {
  if (typeof raw !== 'string') return []
  return raw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function parseYearMonthToIso(raw?: string): string | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed || trimmed.toLowerCase() === 'present') return undefined
  if (/^\d{4}-\d{2}$/.test(trimmed)) return `${trimmed}-01T00:00:00.000Z`
  const parsed = new Date(trimmed)
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString()
  return undefined
}

function buildLexicalExperienceDetails(summary: string | undefined, highlights: string[]): AnyDoc {
  const children: AnyDoc[] = []
  if (summary?.trim()) {
    children.push({
      type: 'paragraph',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      textFormat: 0,
      textStyle: '',
      children: [
        {
          type: 'text',
          version: 1,
          detail: 0,
          format: 0,
          mode: 'normal',
          style: '',
          text: summary.trim(),
        },
      ],
    })
  }

  const cleanHighlights = highlights.map((h) => h.trim()).filter(Boolean)
  if (cleanHighlights.length > 0) {
    children.push({
      type: 'list',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      listType: 'bullet',
      start: 1,
      tag: 'ul',
      children: cleanHighlights.map((text, idx) => ({
        type: 'listitem',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        value: idx + 1,
        children: [
          {
            type: 'text',
            version: 1,
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
          },
        ],
      })),
    })
  }

  if (children.length === 0) {
    children.push({
      type: 'paragraph',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      textFormat: 0,
      textStyle: '',
      children: [],
    })
  }

  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children,
    },
  }
}

export class PayloadMasterCvRepository implements MasterCvRepository {
  constructor(private readonly payload: Payload) {}

  async findById(
    id: string | number,
    options?: { draft?: boolean; locale?: 'en' | 'es' },
  ): Promise<MasterCv | null> {
    const locale = options?.locale ?? 'en'
    try {
      const doc = (await this.payload.findByID({
        collection: 'cvs',
        id,
        depth: 2,
        draft: options?.draft,
        locale,
        fallbackLocale: 'en',
        overrideAccess: true,
      })) as AnyDoc | null

      if (!doc) return null
      return this.mapToMasterCv(doc, locale)
    } catch {
      return null
    }
  }

  async findDefault(options?: { locale?: 'en' | 'es' }): Promise<MasterCv | null> {
    const locale = options?.locale ?? 'en'
    const result = await this.payload.find({
      collection: 'cvs',
      where: {
        isDefault: { equals: true },
      },
      sort: '-updatedAt',
      limit: 10,
      depth: 2,
      locale,
      fallbackLocale: 'en',
      overrideAccess: true,
    })

    if (result.docs.length === 1) {
      return this.mapToMasterCv(result.docs[0] as AnyDoc, locale)
    }

    if (result.docs.length > 1) {
      const mapped = await Promise.all(
        result.docs.map((doc) => this.mapToMasterCv(doc as AnyDoc, locale)),
      )
      return this.mergeBaselineCvs(mapped)
    }

    // Fallback to most recently updated CV if none is explicitly marked default
    const latest = await this.payload.find({
      collection: 'cvs',
      sort: '-updatedAt',
      limit: 1,
      depth: 2,
      locale,
      fallbackLocale: 'en',
      overrideAccess: true,
    })

    return latest.docs[0] ? this.mapToMasterCv(latest.docs[0] as AnyDoc, locale) : null
  }

  async saveTailoredCv(params: SaveTailoredCvParams): Promise<SavedCvReference> {
    const sourceDoc = (await this.payload.findByID({
      collection: 'cvs',
      id: params.sourceCvId,
      depth: 0,
      draft: true,
      locale: params.locale,
      fallbackLocale: 'en',
      overrideAccess: true,
    })) as AnyDoc

    const sourceExperiences: AnyDoc[] = Array.isArray(sourceDoc?.experiences)
      ? sourceDoc.experiences
      : []

    const mappedExperiences = params.tailoredCv.experiences.map((exp) => {
      const matchedSource =
        sourceExperiences.find((s) => exp.sourceExperienceId && String(s.id) === String(exp.sourceExperienceId)) ||
        sourceExperiences.find(
          (s) =>
            String(s.company || '').toLowerCase() === exp.company.toLowerCase() &&
            String(s.title || '').toLowerCase() === exp.title.toLowerCase(),
        ) ||
        sourceExperiences.find(
          (s) => String(s.company || '').toLowerCase() === exp.company.toLowerCase(),
        )

      const isCurrent =
        !exp.endDate ||
        exp.endDate.toLowerCase() === 'present' ||
        (matchedSource ? Boolean(matchedSource.isCurrent) && !parseYearMonthToIso(exp.endDate) : false)

      const startDate =
        parseYearMonthToIso(exp.startDate) ||
        matchedSource?.startDate ||
        new Date().toISOString()

      const endDate = isCurrent
        ? undefined
        : parseYearMonthToIso(exp.endDate) || matchedSource?.endDate

      return {
        title: exp.title,
        company: exp.company,
        location: exp.location || matchedSource?.location || '',
        employmentType: matchedSource?.employmentType || 'full-time',
        companyUrl: matchedSource?.companyUrl || '',
        startDate,
        ...(endDate ? { endDate } : {}),
        isCurrent,
        details: buildLexicalExperienceDetails(exp.summary, exp.highlights),
        technologies: Array.isArray(matchedSource?.technologies) ? matchedSource.technologies : [],
      }
    })

    const includeSkills = sourceDoc?.includeSkills !== false
    const mappedSkillGroups =
      includeSkills && params.tailoredCv.skills.length > 0
        ? params.tailoredCv.skills.map((group) => ({
            category: group.category,
            technologies: [],
            additionalSkills: group.skills.map((s) => s.name).join(', '),
          }))
        : Array.isArray(sourceDoc?.skillGroups)
          ? sourceDoc.skillGroups.map((g: AnyDoc) => ({
              category: g.category,
              technologies: Array.isArray(g.technologies) ? g.technologies : [],
              additionalSkills: g.additionalSkills || '',
            }))
          : []

    const baseData: Record<string, unknown> = {
      headline: params.tailoredCv.headline,
      summary: params.tailoredCv.summary,
      experiences: mappedExperiences,
      includeSkills,
      skillGroups: mappedSkillGroups,
      includeProjects: sourceDoc?.includeProjects !== false,
      featuredProjects: Array.isArray(sourceDoc?.featuredProjects) ? sourceDoc.featuredProjects : [],
      customProjects: Array.isArray(sourceDoc?.customProjects)
        ? sourceDoc.customProjects.map((p: AnyDoc) => ({
            name: p.name,
            role: p.role || '',
            url: p.url || '',
            summary: p.summary || '',
            impact: p.impact || '',
            technologies: Array.isArray(p.technologies) ? p.technologies : [],
          }))
        : [],
      education: Array.isArray(sourceDoc?.education)
        ? sourceDoc.education.map((e: AnyDoc) => ({
            institute: e.institute ?? undefined,
            institutionName: e.institutionName || '',
            credential: e.credential,
            type: e.type || 'degree',
            startDate: e.startDate ?? undefined,
            endDate: e.endDate ?? undefined,
            location: e.location || '',
            credentialUrl: e.credentialUrl || '',
            highlights: e.highlights || '',
          }))
        : [],
      languages: Array.isArray(sourceDoc?.languages)
        ? sourceDoc.languages.map((l: AnyDoc) => ({
            language: l.language,
            proficiency: l.proficiency || 'professional',
          }))
        : [],
      additionalInfo: sourceDoc?.additionalInfo || '',
    }

    if (params.mode === 'clone') {
      const created = (await this.payload.create({
        collection: 'cvs',
        locale: params.locale,
        draft: false,
        data: {
          ...baseData,
          title: params.title,
          template: params.template || sourceDoc?.template || 'P00',
          isDefault: false,
          _status: 'published',
        } as any,
        overrideAccess: true,
      })) as AnyDoc

      return {
        id: created.id,
        slug: created.slug || undefined,
        versionCode: created.versionCode || undefined,
        template: created.template || undefined,
      }
    }

    const updated = (await this.payload.update({
      collection: 'cvs',
      id: params.sourceCvId,
      locale: params.locale,
      data: {
        ...baseData,
        _status: 'published',
      } as AnyDoc,
      overrideAccess: true,
    })) as AnyDoc

    return {
      id: updated.id,
      slug: updated.slug || undefined,
      versionCode: updated.versionCode || undefined,
      template: updated.template || undefined,
    }
  }

  private mergeBaselineCvs(cvs: MasterCv[]): MasterCv {
    const primary = cvs[0]!
    const seenExp = new Set<string>()
    const experiences: MasterCvExperience[] = []
    const skillMap = new Map<string, Set<string>>()
    const seenProj = new Set<string>()
    const projects: MasterCvProject[] = []
    const seenEdu = new Set<string>()
    const education: MasterCvEducation[] = []
    const seenLang = new Set<string>()
    const languages: MasterCvLanguage[] = []

    for (const cv of cvs) {
      for (const exp of cv.experiences) {
        const key = `${exp.company.toLowerCase()}|${exp.title.toLowerCase()}|${exp.startDate}`
        if (!seenExp.has(key)) {
          seenExp.add(key)
          experiences.push(exp)
        }
      }
      for (const group of cv.skillGroups) {
        const set = skillMap.get(group.category) ?? new Set<string>()
        for (const s of group.skills) set.add(s)
        skillMap.set(group.category, set)
      }
      for (const proj of cv.projects) {
        const key = proj.name.toLowerCase()
        if (!seenProj.has(key)) {
          seenProj.add(key)
          projects.push(proj)
        }
      }
      for (const edu of cv.education) {
        const key = `${edu.institution.toLowerCase()}|${edu.credential.toLowerCase()}`
        if (!seenEdu.has(key)) {
          seenEdu.add(key)
          education.push(edu)
        }
      }
      for (const lang of cv.languages) {
        const key = lang.language.toLowerCase()
        if (!seenLang.has(key)) {
          seenLang.add(key)
          languages.push(lang)
        }
      }
    }

    return {
      ...primary,
      experiences,
      skillGroups: Array.from(skillMap.entries()).map(([category, set]) => ({
        category,
        skills: Array.from(set),
      })),
      projects,
      education,
      languages,
      additionalInfo: cvs
        .map((c) => c.additionalInfo)
        .filter(Boolean)
        .join('\n\n') || undefined,
    }
  }

  private async mapToMasterCv(doc: AnyDoc, locale: 'en' | 'es' = 'en'): Promise<MasterCv> {
    let cvProfile: AnyDoc | null = null
    let siteSettings: AnyDoc | null = null

    try {
      cvProfile = (await this.payload.findGlobal({
        slug: 'cv-profile',
        depth: 2,
        locale,
        fallbackLocale: 'en',
        overrideAccess: true,
      })) as AnyDoc
    } catch {
      cvProfile = null
    }

    try {
      siteSettings = (await this.payload.findGlobal({
        slug: 'site-settings',
        depth: 1,
        overrideAccess: true,
      })) as AnyDoc
    } catch {
      siteSettings = null
    }

    const socialPlatforms: AnyDoc[] = Array.isArray(siteSettings?.socialMedia?.platforms)
      ? siteSettings.socialMedia.platforms
      : []

    const findSocial = (platform: string): string | undefined =>
      socialPlatforms.find((p) => p?.platform === platform)?.url || undefined

    const resolvePhotoUrl = (photo: unknown): string | undefined =>
      photo && typeof photo === 'object' && 'url' in photo && typeof photo.url === 'string'
        ? photo.url
        : undefined

    const photoUrl = resolvePhotoUrl(cvProfile?.photo)

    const experiences: MasterCvExperience[] = (Array.isArray(doc.experiences) ? doc.experiences : []).map(
      (exp: AnyDoc, idx: number) => {
        const parsedRich = extractLexicalExperience(exp.details)
        const legacyHighlights = (Array.isArray(exp.highlights) ? exp.highlights : [])
          .map((h: AnyDoc) => String(h?.highlight || '').trim())
          .filter(Boolean)

        return {
          id: String(exp.id || `exp-${idx}`),
          title: String(exp.title || ''),
          company: String(exp.company || ''),
          companyUrl: exp.companyUrl || undefined,
          location: exp.location || undefined,
          startDate: formatYearMonth(exp.startDate) || '',
          endDate: exp.isCurrent ? 'Present' : formatYearMonth(exp.endDate),
          isCurrent: Boolean(exp.isCurrent),
          employmentType: exp.employmentType || undefined,
          description: parsedRich.description || exp.description || undefined,
          highlights: parsedRich.highlights.length > 0 ? parsedRich.highlights : legacyHighlights,
          technologies: extractTechNames(exp.technologies),
        }
      },
    )

    const includeSkills = doc.includeSkills !== false
    const skillGroups: MasterCvSkillGroup[] = includeSkills
      ? (Array.isArray(doc.skillGroups) ? doc.skillGroups : [])
          .map((group: AnyDoc) => ({
            category: String(group.category || 'Skills'),
            skills: deduplicateStrings([
              ...extractTechNames(group.technologies),
              ...parseCommaSkills(group.additionalSkills),
            ]),
          }))
          .filter((g) => g.skills.length > 0)
      : []

    const baseWebsite = String(
      cvProfile?.website || process.env.NEXT_PUBLIC_SERVER_URL || '',
    ).replace(/\/$/, '')

    const includeProjects = doc.includeProjects !== false
    const portfolioProjects: MasterCvProject[] = includeProjects
      ? (Array.isArray(doc.featuredProjects) ? doc.featuredProjects : [])
          .filter((p: unknown): p is AnyDoc => Boolean(p && typeof p === 'object'))
          .map((p: AnyDoc) => ({
            id: `portfolio:${p.id}`,
            name: String(p.title || ''),
            url:
              p.liveUrl ||
              (p.slug ? `${baseWebsite ? `${baseWebsite}` : ''}/projects/${p.slug}` : undefined),
            summary: p.summary || undefined,
            technologies: extractTechNames(p.technologies),
            source: 'portfolio' as const,
          }))
      : []

    const customProjects: MasterCvProject[] = includeProjects
      ? (Array.isArray(doc.customProjects) ? doc.customProjects : []).map(
          (p: AnyDoc, idx: number) => ({
            id: `custom:${p.id || idx}`,
            name: String(p.name || ''),
            role: p.role || undefined,
            url: p.url || undefined,
            summary: p.summary || undefined,
            impact: p.impact || undefined,
            technologies: extractTechNames(p.technologies),
            source: 'custom' as const,
          }),
        )
      : []

    const rawEducation =
      Array.isArray(doc.education) && doc.education.length > 0
        ? doc.education
        : Array.isArray(cvProfile?.education)
          ? cvProfile.education
          : []

    const education: MasterCvEducation[] = rawEducation.map((edu: AnyDoc) => {
      const linkedInstitute =
        edu.institute && typeof edu.institute === 'object' ? (edu.institute as AnyDoc) : null
      return {
        institution: String(edu.institutionName || linkedInstitute?.name || ''),
        credential: String(edu.credential || linkedInstitute?.credential || ''),
        type: (edu.type || 'degree') as MasterCvEducation['type'],
        startDate: formatYearMonth(edu.startDate),
        endDate: formatYearMonth(edu.endDate),
        location: edu.location || undefined,
        credentialUrl: edu.credentialUrl || linkedInstitute?.website || undefined,
        highlights: edu.highlights || undefined,
      }
    })

    const rawLanguages =
      Array.isArray(doc.languages) && doc.languages.length > 0
        ? doc.languages
        : Array.isArray(cvProfile?.languages)
          ? cvProfile.languages
          : []

    const languages: MasterCvLanguage[] = rawLanguages
      .filter((l: AnyDoc) => Boolean(l?.language))
      .map((l: AnyDoc) => ({
        language: String(l.language),
        proficiency: String(l.proficiency || 'professional'),
      }))

    const mergedAdditionalInfo = [cvProfile?.additionalInfo, doc.additionalInfo]
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .join('\n\n')

    return {
      id: doc.id,
      title: String(doc.title || 'Master CV'),
      slug: doc.slug || undefined,
      versionCode: doc.versionCode || undefined,
      template: doc.template || undefined,
      language: locale,
      isDefault: Boolean(doc.isDefault),
      candidate: {
        fullName: String(cvProfile?.fullName || siteSettings?.branding?.siteName || ''),
        headline: doc.headline || undefined,
        email: cvProfile?.email || siteSettings?.contact?.email || undefined,
        phone: cvProfile?.phone || siteSettings?.contact?.phone || undefined,
        location: cvProfile?.location || siteSettings?.contact?.address || undefined,
        website: cvProfile?.website || process.env.NEXT_PUBLIC_SERVER_URL || undefined,
        linkedinUrl: cvProfile?.linkedinUrl || findSocial('linkedin'),
        githubUrl: cvProfile?.githubUrl || findSocial('github'),
        photoUrl,
      },
      summary: doc.summary || undefined,
      experiences,
      skillGroups,
      projects: [...portfolioProjects, ...customProjects],
      education,
      languages,
      additionalInfo: mergedAdditionalInfo || undefined,
    }
  }
}
