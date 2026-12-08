import type { Payload } from 'payload'

import type {
  JobSource,
  StoredJobApplicationRecord,
  TargetLanguage,
} from '../../domain/models/cvModels'
import type {
  JobApplicationRepository,
  JobApplicationSavePayload,
} from '../../domain/ports'

type AnyDoc = Record<string, any>

function toPayloadData(payload: JobApplicationSavePayload): Record<string, unknown> {
  return {
    parentCv: payload.parentCvId,
    jobTitle: payload.jobTitle,
    company: payload.company,
    recruiterName: payload.recruiterName ?? '',
    recruiterCompany: payload.recruiterCompany ?? '',
    location: payload.location ?? '',
    workMode: payload.workMode,
    jobUrl: payload.jobUrl ?? '',
    source: payload.source,
    rawJobDescription: payload.rawJobDescription,
    targetLanguage: payload.targetLanguage,
    customInstructions: payload.customInstructions ?? '',
    extractedRequirements: payload.extractedRequirements.map((requirement) => ({ requirement })),
    extractedResponsibilities: payload.extractedResponsibilities.map((responsibility) => ({
      responsibility,
    })),
    extractedNiceToHave: payload.extractedNiceToHave.map((skill) => ({ skill })),
    atsScore: payload.ats.score,
    atsBreakdown: payload.ats.breakdown,
    matchedKeywords: payload.ats.matchedKeywords.map((keyword) => ({ keyword })),
    missingKeywords: payload.ats.missingKeywords.map((item) => ({
      keyword: item.keyword,
      importance: item.importance,
      suggestion: item.suggestion,
    })),
    atsRecommendations: payload.ats.recommendations.map((recommendation) => ({ recommendation })),
    tailoredHeadline: payload.tailoredCv.headline,
    tailoredSummary: payload.tailoredCv.summary,
    tailoredSkills: payload.tailoredCv.skills.map((group) => ({
      category: group.category,
      skills: group.skills.map((s) => ({ name: s.name, matched: s.matched })),
    })),
    tailoredExperiences: payload.tailoredCv.experiences.map((exp) => ({
      sourceExperienceId: exp.sourceExperienceId ?? '',
      title: exp.title,
      company: exp.company,
      location: exp.location ?? '',
      startDate: exp.startDate ?? '',
      endDate: exp.endDate ?? '',
      relevanceScore: exp.relevanceScore,
      summary: exp.summary ?? '',
      highlights: exp.highlights.map((highlight) => ({ highlight })),
      technologies: exp.technologies.map((name) => ({ name })),
    })),
    tailoredProjects: payload.tailoredCv.projects.map((proj) => ({
      sourceProjectId: proj.sourceProjectId ?? '',
      name: proj.name,
      role: proj.role ?? '',
      url: proj.url ?? '',
      summary: proj.summary ?? '',
      highlights: proj.highlights.map((highlight) => ({ highlight })),
      technologies: proj.technologies.map((name) => ({ name })),
    })),
    tailoredEducation: payload.tailoredCv.education.map((edu) => ({
      institution: edu.institution,
      credential: edu.credential,
      period: edu.period ?? '',
      details: edu.details ?? '',
    })),
    tailoredLanguages: payload.tailoredCv.languages.map((lang) => ({
      language: lang.language,
      proficiency: lang.proficiency ?? '',
    })),
    recruiterReply: payload.recruiterReply,
    coverLetter: payload.coverLetter,
    tailoredDescription: payload.tailoredCv,
    aiStatus: 'completed',
    aiModel: payload.aiModel,
    aiGeneratedAt: payload.aiGeneratedAt,
    aiError: '',
  }
}

export class PayloadJobApplicationRepository implements JobApplicationRepository {
  constructor(private readonly payload: Payload) {}

  async findById(id: string | number): Promise<StoredJobApplicationRecord | null> {
    try {
      const doc = (await this.payload.findByID({
        collection: 'job-applications',
        id,
        depth: 0,
        overrideAccess: true,
      })) as AnyDoc | null

      if (!doc) return null

      const parentCvId =
        doc.parentCv && typeof doc.parentCv === 'object' ? doc.parentCv.id : doc.parentCv

      return {
        id: doc.id,
        parentCvId: parentCvId ?? undefined,
        jobTitle: doc.jobTitle || undefined,
        company: doc.company || undefined,
        jobUrl: doc.jobUrl || undefined,
        source: (doc.source || 'manual') as JobSource,
        rawJobDescription: doc.rawJobDescription || undefined,
        targetLanguage: (doc.targetLanguage || 'auto') as TargetLanguage,
        customInstructions: doc.customInstructions || undefined,
        template: doc.template || undefined,
        atsScore: typeof doc.atsScore === 'number' ? doc.atsScore : undefined,
        matchedKeywords: Array.isArray(doc.matchedKeywords)
          ? doc.matchedKeywords
              .map((k: AnyDoc) => String(k?.keyword || '').trim())
              .filter(Boolean)
          : undefined,
        missingKeywords: Array.isArray(doc.missingKeywords)
          ? doc.missingKeywords
              .map((k: AnyDoc) => String(k?.keyword || '').trim())
              .filter(Boolean)
          : undefined,
      }
    } catch {
      return null
    }
  }

  async countByParentCvId(
    cvId: string | number,
    excludeJobApplicationId?: string | number,
  ): Promise<number> {
    const where: AnyDoc = {
      parentCv: { equals: cvId },
    }
    if (excludeJobApplicationId !== undefined) {
      where.id = { not_equals: excludeJobApplicationId }
    }
    const result = await this.payload.count({
      collection: 'job-applications',
      where,
      overrideAccess: true,
    })
    return result.totalDocs
  }

  async markStatus(
    id: string | number,
    status: 'fetching' | 'generating' | 'completed' | 'failed',
    error?: string,
  ): Promise<void> {
    await this.payload.update({
      collection: 'job-applications',
      id,
      data: {
        aiStatus: status,
        ...(error !== undefined ? { aiError: error } : {}),
      } as AnyDoc,
      overrideAccess: true,
      context: { skipHooks: true },
    })
  }

  async createTailored(payload: JobApplicationSavePayload): Promise<{ id: string | number }> {
    const created = await this.payload.create({
      collection: 'job-applications',
      data: toPayloadData(payload) as AnyDoc,
      overrideAccess: true,
      context: { skipHooks: true },
    })
    return { id: created.id }
  }

  async updateTailored(
    id: string | number,
    payload: JobApplicationSavePayload,
  ): Promise<{ id: string | number }> {
    const updated = await this.payload.update({
      collection: 'job-applications',
      id,
      data: toPayloadData(payload) as AnyDoc,
      overrideAccess: true,
      context: { skipHooks: true },
    })
    return { id: updated.id }
  }
}
