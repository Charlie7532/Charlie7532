import type {
  AiEngineSettings,
  AiTailoringOutput,
  AtsReport,
  FetchedJobPosting,
  JobSource,
  MasterCv,
  StoredJobApplicationRecord,
  TailoredCvDocument,
  TargetLanguage,
  WorkMode,
} from '../models/cvModels'

export interface SaveTailoredCvParams {
  sourceCvId: string | number
  mode: 'clone' | 'update'
  title: string
  template?: string
  locale: 'en' | 'es'
  tailoredCv: TailoredCvDocument
}

export interface SavedCvReference {
  id: string | number
  slug?: string
  versionCode?: string
  template?: string
}

export interface MasterCvRepository {
  findById(
    id: string | number,
    options?: { draft?: boolean; locale?: 'en' | 'es' },
  ): Promise<MasterCv | null>
  findDefault(options?: { locale?: 'en' | 'es' }): Promise<MasterCv | null>
  saveTailoredCv(params: SaveTailoredCvParams): Promise<SavedCvReference>
}

export interface JobApplicationSavePayload {
  parentCvId: string | number
  jobTitle: string
  company: string
  recruiterName?: string
  recruiterCompany?: string
  location?: string
  workMode: WorkMode
  jobUrl?: string
  source: JobSource
  rawJobDescription: string
  targetLanguage: TargetLanguage
  customInstructions?: string
  extractedRequirements: string[]
  extractedResponsibilities: string[]
  extractedNiceToHave: string[]
  ats: AtsReport
  tailoredCv: TailoredCvDocument
  recruiterReply: string
  coverLetter: string
  aiModel: string
  aiGeneratedAt: string
}

export interface JobApplicationRepository {
  findById(id: string | number): Promise<StoredJobApplicationRecord | null>
  countByParentCvId(
    cvId: string | number,
    excludeJobApplicationId?: string | number,
  ): Promise<number>
  markStatus(
    id: string | number,
    status: 'fetching' | 'generating' | 'completed' | 'failed',
    error?: string,
  ): Promise<void>
  createTailored(payload: JobApplicationSavePayload): Promise<{ id: string | number }>
  updateTailored(id: string | number, payload: JobApplicationSavePayload): Promise<{ id: string | number }>
}

export interface AiSettingsRepository {
  getSettings(): Promise<AiEngineSettings>
}

export interface JobPostingFetcher {
  fetchFromUrl(url: string): Promise<FetchedJobPosting>
}

export interface PreviousAtsContext {
  score: number
  matchedKeywords: string[]
  missingKeywords: string[]
  droppedKeywords?: string[]
}

export interface CvAiEngine {
  tailorCv(params: {
    masterCv: MasterCv
    rawJobDescription: string
    jobUrl?: string
    hintJobTitle?: string
    hintCompany?: string
    targetLanguage: TargetLanguage
    customInstructions?: string
    previousAts?: PreviousAtsContext
    settings: AiEngineSettings
  }): Promise<{ output: AiTailoringOutput; modelUsed: string }>
}
