import { z } from 'zod'

export const TargetLanguageSchema = z.enum(['auto', 'en', 'es'])
export type TargetLanguage = z.infer<typeof TargetLanguageSchema>

export const JobSourceSchema = z.enum([
  'manual',
  'linkedin_url',
  'linkedin_dm',
  'job_url',
  'recruiter_message',
  'other',
])
export type JobSource = z.infer<typeof JobSourceSchema>

export const WorkModeSchema = z.enum(['remote', 'hybrid', 'onsite', 'unspecified'])
export type WorkMode = z.infer<typeof WorkModeSchema>

export interface CandidateProfile {
  fullName: string
  headline?: string
  email?: string
  phone?: string
  location?: string
  website?: string
  linkedinUrl?: string
  githubUrl?: string
  photoUrl?: string
}

export interface MasterCvExperience {
  id: string
  title: string
  company: string
  companyUrl?: string
  location?: string
  startDate: string
  endDate?: string
  isCurrent?: boolean
  employmentType?: string
  description?: string
  highlights: string[]
  technologies: string[]
}

export interface MasterCvSkillGroup {
  category: string
  skills: string[]
}

export interface MasterCvProject {
  id: string
  name: string
  role?: string
  url?: string
  summary?: string
  impact?: string
  technologies: string[]
  source: 'portfolio' | 'custom'
}

export interface MasterCvEducation {
  institution: string
  credential: string
  type: 'degree' | 'certification' | 'bootcamp' | 'course'
  startDate?: string
  endDate?: string
  location?: string
  credentialUrl?: string
  highlights?: string
}

export interface MasterCvLanguage {
  language: string
  proficiency: string
}

export interface MasterCv {
  id: string | number
  title: string
  slug?: string
  versionCode?: string
  template?: string
  language: 'en' | 'es'
  isDefault: boolean
  candidate: CandidateProfile
  summary?: string
  experiences: MasterCvExperience[]
  skillGroups: MasterCvSkillGroup[]
  projects: MasterCvProject[]
  education: MasterCvEducation[]
  languages: MasterCvLanguage[]
  additionalInfo?: string
}

export const AiTailoringOutputSchema = z.object({
  jobAnalysis: z.object({
    jobTitle: z.string().min(1),
    company: z.string().min(1),
    recruiterName: z.string().optional().default(''),
    recruiterCompany: z.string().optional().default(''),
    location: z.string().optional().default(''),
    workMode: WorkModeSchema.optional().default('unspecified'),
    detectedLanguage: z.enum(['en', 'es']).optional().default('en'),
    requirements: z.array(z.string()).default([]),
    responsibilities: z.array(z.string()).default([]),
    niceToHave: z.array(z.string()).default([]),
    targetKeywords: z.array(z.string()).default([]),
  }),
  atsAnalysis: z.object({
    experienceAlignmentScore: z.number().min(0).max(100),
    matchedKeywords: z.array(z.string()).default([]),
    missingKeywords: z
      .array(
        z.object({
          keyword: z.string().min(1),
          importance: z.enum(['required', 'preferred']).default('preferred'),
          suggestion: z.string().optional().default(''),
        }),
      )
      .default([]),
    recommendations: z.array(z.string()).default([]),
  }),
  tailoredCv: z.object({
    headline: z.string().min(1),
    summary: z.string().min(1),
    skills: z
      .array(
        z.object({
          category: z.string().min(1),
          skills: z.array(
            z.object({
              name: z.string().min(1),
              matched: z.boolean().default(false),
            }),
          ),
        }),
      )
      .default([]),
    experiences: z
      .array(
        z.object({
          sourceExperienceId: z.string().optional().default(''),
          title: z.string().min(1),
          company: z.string().min(1),
          location: z.string().optional().default(''),
          startDate: z.string().optional().default(''),
          endDate: z.string().optional().default(''),
          relevanceScore: z.number().min(0).max(100).default(70),
          summary: z.string().optional().default(''),
          highlights: z.array(z.string()).default([]),
          technologies: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    projects: z
      .array(
        z.object({
          sourceProjectId: z.string().optional().default(''),
          name: z.string().min(1),
          role: z.string().optional().default(''),
          url: z.string().optional().default(''),
          summary: z.string().optional().default(''),
          highlights: z.array(z.string()).default([]),
          technologies: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    education: z
      .array(
        z.object({
          institution: z.string().min(1),
          credential: z.string().min(1),
          period: z.string().optional().default(''),
          details: z.string().optional().default(''),
        }),
      )
      .default([]),
    languages: z
      .array(
        z.object({
          language: z.string().min(1),
          proficiency: z.string().optional().default(''),
        }),
      )
      .default([]),
  }),
  recruiterReply: z.string().optional().default(''),
  coverLetter: z.string().optional().default(''),
})

export type AiTailoringOutput = z.infer<typeof AiTailoringOutputSchema>

export interface AtsBreakdown {
  keywordMatch: number
  experienceAlignment: number
  skillsCoverage: number
  impactAndClarity: number
}

export interface AtsReport {
  score: number
  breakdown: AtsBreakdown
  matchedKeywords: string[]
  missingKeywords: Array<{
    keyword: string
    importance: 'required' | 'preferred'
    suggestion: string
  }>
  recommendations: string[]
}

/**
 * Canonical, PDF-template-ready CV document contract (used by Step 2 templates).
 */
export interface TailoredCvDocument {
  schemaVersion: '1.0'
  generatedAt: string
  language: 'en' | 'es'
  targetRole: {
    jobTitle: string
    company: string
    jobUrl?: string
  }
  candidate: CandidateProfile
  headline: string
  summary: string
  skills: Array<{
    category: string
    skills: Array<{ name: string; matched: boolean }>
  }>
  experiences: Array<{
    sourceExperienceId?: string
    title: string
    company: string
    location?: string
    startDate?: string
    endDate?: string
    relevanceScore: number
    summary?: string
    highlights: string[]
    technologies: string[]
  }>
  projects: Array<{
    sourceProjectId?: string
    name: string
    role?: string
    url?: string
    summary?: string
    highlights: string[]
    technologies: string[]
  }>
  education: Array<{
    institution: string
    credential: string
    period?: string
    details?: string
  }>
  languages: Array<{
    language: string
    proficiency?: string
  }>
  ats: {
    score: number
    breakdown: AtsBreakdown
    matchedKeywords: string[]
  }
}

export interface AiEngineSettings {
  model: string
  fallbackModel?: string
  temperature: number
  globalSystemInstructions?: string
}

export interface FetchedJobPosting {
  url: string
  source: JobSource
  rawText: string
  title?: string
  company?: string
  location?: string
}

export const GenerateTailoredCvInputSchema = z
  .object({
    jobApplicationId: z.union([z.string(), z.number()]).optional(),
    parentCvId: z.union([z.string(), z.number()]).optional(),
    jobUrl: z.string().trim().optional(),
    rawJobDescription: z.string().trim().optional(),
    jobTitle: z.string().trim().optional(),
    company: z.string().trim().optional(),
    source: JobSourceSchema.optional(),
    targetLanguage: TargetLanguageSchema.optional(),
    customInstructions: z.string().trim().optional(),
    refetchUrl: z.boolean().optional().default(false),
    modelOverride: z.string().trim().optional(),
  })
  .refine(
    (data) =>
      Boolean(data.jobApplicationId) ||
      Boolean(data.jobUrl && data.jobUrl.length > 0) ||
      Boolean(data.rawJobDescription && data.rawJobDescription.length > 0),
    {
      message: 'Provide either jobApplicationId, jobUrl, or rawJobDescription.',
    },
  )

export type GenerateTailoredCvInput = z.infer<typeof GenerateTailoredCvInputSchema>

export interface StoredJobApplicationRecord {
  id: string | number
  parentCvId?: string | number
  jobTitle?: string
  company?: string
  jobUrl?: string
  source?: JobSource
  rawJobDescription?: string
  targetLanguage?: TargetLanguage
  customInstructions?: string
  template?: string
  atsScore?: number
  matchedKeywords?: string[]
  missingKeywords?: string[]
}

export interface GenerateTailoredCvResult {
  jobApplicationId: string | number
  linkedCvId: string | number
  linkedCvSlug?: string
  cvAction: 'cloned' | 'updated' | 'kept'
  jobTitle: string
  company: string
  modelUsed: string
  ats: AtsReport
  tailoredCv: TailoredCvDocument
  recruiterReply: string
  coverLetter: string
  warnings: string[]
}
