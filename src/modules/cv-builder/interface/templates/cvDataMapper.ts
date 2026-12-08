import type { MasterCv, TailoredCvDocument } from '../../domain/models/cvModels'
import { normalizeTemplateId, type CvTemplateId } from './templateConfig'

export { normalizeTemplateId, type CvTemplateId }

export function formatDocumentFilename(params: {
  kind: 'cv' | 'cover-letter'
  fullName?: string
  codeSlug: string
}): string {
  const prefix = params.kind === 'cover-letter' ? 'Cover Letter' : 'CV'
  const cleanName = params.fullName?.trim()
  return cleanName
    ? `${prefix} ${cleanName} [${params.codeSlug}]`
    : `${prefix} [${params.codeSlug}]`
}

export interface CvRenderData {
  fullName: string
  headline: string
  email?: string
  phone?: string
  location?: string
  website?: string
  linkedinUrl?: string
  githubUrl?: string
  photoUrl?: string
  summary: string
  experiences: Array<{
    title: string
    company: string
    location?: string
    period: string
    summary?: string
    highlights: string[]
    technologies: string[]
  }>
  projects: Array<{
    name: string
    role?: string
    url?: string
    summary?: string
    highlights: string[]
    technologies: string[]
  }>
  education: Array<{
    credential: string
    institution: string
    location?: string
    period: string
    details?: string
  }>
  skillGroups: Array<{
    category: string
    skills: Array<{ name: string; matched?: boolean }>
  }>
  languages: Array<{
    language: string
    proficiencyLabel: string
    percent: number
  }>
  template: CvTemplateId
  versionCode: string
  language: 'en' | 'es'
  atsScore?: number | null
  targetRoleLabel?: string
  company?: string
  recruiterName?: string
  coverLetter?: string
}

const PROFICIENCY_MAP: Record<string, { label: string; percent: number }> = {
  native: { label: 'Native Speaker', percent: 100 },
  fluent: { label: 'Upper Advanced (C1)', percent: 90 },
  professional: { label: 'Professional Working (B2)', percent: 80 },
  conversational: { label: 'Intermediate (B1)', percent: 70 },
  basic: { label: 'Basic (A2)', percent: 45 },
}

function formatPeriod(startDate?: string, endDate?: string, isCurrent?: boolean): string {
  const fmt = (raw?: string) => {
    if (!raw) return ''
    if (/^\d{4}-\d{2}/.test(raw)) {
      const [y, m] = raw.split('-')
      return `${m}/${y}`
    }
    return raw
  }
  const start = fmt(startDate)
  const end = isCurrent || !endDate || endDate.toLowerCase() === 'present' ? 'Present' : fmt(endDate)
  if (!start && !end) return ''
  if (!start) return end
  return `${start} - ${end}`
}

function mapLanguage(language: string, proficiency?: string): {
  language: string
  proficiencyLabel: string
  percent: number
} {
  const key = (proficiency || '').toLowerCase()
  const mapped = PROFICIENCY_MAP[key]
  if (mapped) return { language, proficiencyLabel: mapped.label, percent: mapped.percent }
  if (key.includes('native')) return { language, proficiencyLabel: proficiency || 'Native', percent: 100 }
  if (key.includes('c1') || key.includes('fluent') || key.includes('advanced')) {
    return { language, proficiencyLabel: proficiency || 'Fluent', percent: 90 }
  }
  if (key.includes('b1') || key.includes('intermediate')) {
    return { language, proficiencyLabel: proficiency || 'Intermediate', percent: 70 }
  }
  return { language, proficiencyLabel: proficiency || 'Professional', percent: 80 }
}

export function masterCvToRenderData(
  cv: MasterCv,
  meta: { template?: unknown; versionCode?: string },
): CvRenderData {
  return {
    fullName: cv.candidate.fullName || cv.title,
    headline: cv.candidate.headline || '',
    email: cv.candidate.email,
    phone: cv.candidate.phone,
    location: cv.candidate.location,
    website: cv.candidate.website,
    linkedinUrl: cv.candidate.linkedinUrl,
    githubUrl: cv.candidate.githubUrl,
    photoUrl: cv.candidate.photoUrl,
    summary: cv.summary || '',
    experiences: cv.experiences.map((e) => ({
      title: e.title,
      company: e.company,
      location: e.location,
      period: formatPeriod(e.startDate, e.endDate, e.isCurrent),
      summary: e.description,
      highlights: e.highlights,
      technologies: e.technologies,
    })),
    projects: cv.projects.map((p) => ({
      name: p.name,
      role: p.role,
      url: p.url,
      summary: p.summary,
      highlights: p.impact ? [p.impact] : [],
      technologies: p.technologies,
    })),
    education: cv.education.map((edu) => ({
      credential: edu.credential,
      institution: edu.institution,
      location: edu.location,
      period: formatPeriod(edu.startDate, edu.endDate, false),
      details: edu.highlights,
    })),
    skillGroups: cv.skillGroups.map((g) => ({
      category: g.category,
      skills: g.skills.map((name) => ({ name })),
    })),
    languages: cv.languages.map((l) => mapLanguage(l.language, l.proficiency)),
    template: normalizeTemplateId(meta.template),
    versionCode: meta.versionCode || '072401',
    language: cv.language,
  }
}

export function jobApplicationToRenderData(
  appDoc: Record<string, any>,
  linkedMasterCv?: MasterCv | null,
): CvRenderData {
  // Primary source of truth: the linked CV document in the `cvs` collection.
  if (linkedMasterCv) {
    const base = masterCvToRenderData(linkedMasterCv, {
      template: linkedMasterCv.template || appDoc.template,
      versionCode: linkedMasterCv.versionCode || appDoc.versionCode,
    })

    return {
      ...base,
      atsScore: typeof appDoc.atsScore === 'number' ? appDoc.atsScore : null,
      targetRoleLabel: [appDoc.jobTitle, appDoc.company].filter(Boolean).join(' — ') || undefined,
      company: appDoc.company || undefined,
      recruiterName: appDoc.recruiterName || undefined,
      coverLetter: typeof appDoc.coverLetter === 'string' ? appDoc.coverLetter : '',
    }
  }

  // Fallback for legacy job applications that have no linked CV yet
  const snapshot = appDoc.tailoredDescription as TailoredCvDocument | undefined
  const candidate = snapshot?.candidate || { fullName: '' }

  const experiences =
    Array.isArray(appDoc.tailoredExperiences) && appDoc.tailoredExperiences.length > 0
      ? appDoc.tailoredExperiences.map((e: Record<string, any>) => ({
          title: String(e.title || ''),
          company: String(e.company || ''),
          location: e.location || undefined,
          period: formatPeriod(e.startDate, e.endDate, false),
          summary: e.summary || undefined,
          highlights: Array.isArray(e.highlights)
            ? e.highlights.map((h: any) => String(h?.highlight || '')).filter(Boolean)
            : [],
          technologies: Array.isArray(e.technologies)
            ? e.technologies.map((t: any) => String(t?.name || '')).filter(Boolean)
            : [],
        }))
      : snapshot?.experiences?.length
        ? snapshot.experiences.map((e) => ({
            title: e.title,
            company: e.company,
            location: e.location,
            period: formatPeriod(e.startDate, e.endDate, false),
            summary: e.summary,
            highlights: e.highlights,
            technologies: e.technologies,
          }))
        : []

  const projects =
    Array.isArray(appDoc.tailoredProjects) && appDoc.tailoredProjects.length > 0
      ? appDoc.tailoredProjects.map((p: Record<string, any>) => ({
          name: String(p.name || ''),
          role: p.role || undefined,
          url: p.url || undefined,
          summary: p.summary || undefined,
          highlights: Array.isArray(p.highlights)
            ? p.highlights.map((h: any) => String(h?.highlight || '')).filter(Boolean)
            : [],
          technologies: Array.isArray(p.technologies)
            ? p.technologies.map((t: any) => String(t?.name || '')).filter(Boolean)
            : [],
        }))
      : snapshot?.projects?.length
        ? snapshot.projects
        : []

  const education =
    Array.isArray(appDoc.tailoredEducation) && appDoc.tailoredEducation.length > 0
      ? appDoc.tailoredEducation.map((edu: Record<string, any>) => ({
          credential: String(edu.credential || ''),
          institution: String(edu.institution || ''),
          period: String(edu.period || ''),
          details: edu.details || undefined,
        }))
      : snapshot?.education?.length
        ? snapshot.education.map((edu) => ({
            credential: edu.credential,
            institution: edu.institution,
            period: edu.period || '',
            details: edu.details,
          }))
        : []

  const skillGroups =
    Array.isArray(appDoc.tailoredSkills) && appDoc.tailoredSkills.length > 0
      ? appDoc.tailoredSkills.map((g: Record<string, any>) => ({
          category: String(g.category || 'Skills'),
          skills: Array.isArray(g.skills)
            ? g.skills.map((s: any) => ({ name: String(s?.name || ''), matched: Boolean(s?.matched) }))
            : [],
        }))
      : snapshot?.skills?.length
        ? snapshot.skills
        : []

  const languages =
    Array.isArray(appDoc.tailoredLanguages) && appDoc.tailoredLanguages.length > 0
      ? appDoc.tailoredLanguages.map((l: Record<string, any>) =>
          mapLanguage(String(l.language || ''), l.proficiency),
        )
      : snapshot?.languages?.length
        ? snapshot.languages.map((l) => mapLanguage(l.language, l.proficiency))
        : []

  return {
    fullName: candidate.fullName || 'Candidate CV',
    headline: appDoc.tailoredHeadline || snapshot?.headline || candidate.headline || appDoc.jobTitle || '',
    email: candidate.email,
    phone: candidate.phone,
    location: candidate.location,
    website: candidate.website,
    linkedinUrl: candidate.linkedinUrl,
    githubUrl: candidate.githubUrl,
    photoUrl: candidate.photoUrl,
    summary: appDoc.tailoredSummary || snapshot?.summary || '',
    experiences,
    projects,
    education,
    skillGroups,
    languages,
    template: normalizeTemplateId(appDoc.template),
    versionCode: appDoc.versionCode || '122601',
    language: snapshot?.language || (appDoc.targetLanguage === 'es' ? 'es' : 'en'),
    atsScore: typeof appDoc.atsScore === 'number' ? appDoc.atsScore : null,
    targetRoleLabel: [appDoc.jobTitle, appDoc.company].filter(Boolean).join(' — ') || undefined,
    company: appDoc.company || undefined,
    recruiterName: appDoc.recruiterName || undefined,
    coverLetter: typeof appDoc.coverLetter === 'string' ? appDoc.coverLetter : '',
  }
}
