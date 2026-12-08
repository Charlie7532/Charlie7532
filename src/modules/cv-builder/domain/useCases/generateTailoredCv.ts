import {
  BaseCvNotFoundError,
  JobApplicationNotFoundError,
  JobUrlFetchError,
  ValidationError,
} from '../errors'
import {
  GenerateTailoredCvInputSchema,
  type GenerateTailoredCvInput,
  type GenerateTailoredCvResult,
  type JobSource,
  type MasterCv,
  type StoredJobApplicationRecord,
  type TargetLanguage,
} from '../models/cvModels'
import type {
  AiSettingsRepository,
  CvAiEngine,
  JobApplicationRepository,
  JobPostingFetcher,
  MasterCvRepository,
} from '../ports'
import {
  buildTailoredCvSnapshot,
  computeDeterministicAtsReport,
  detectJobSource,
  resolveOutputLanguage,
} from '../rules/atsScoringRules'

export interface GenerateTailoredCvDeps {
  masterCvRepo: MasterCvRepository
  jobApplicationRepo: JobApplicationRepository
  aiSettingsRepo: AiSettingsRepository
  jobPostingFetcher: JobPostingFetcher
  cvAiEngine: CvAiEngine
}

export class GenerateTailoredCvUseCase {
  constructor(private readonly deps: GenerateTailoredCvDeps) {}

  async execute(rawInput: GenerateTailoredCvInput): Promise<GenerateTailoredCvResult> {
    const input = GenerateTailoredCvInputSchema.parse(rawInput)
    const warnings: string[] = []

    let existingApp: StoredJobApplicationRecord | null = null
    if (input.jobApplicationId !== undefined) {
      existingApp = await this.deps.jobApplicationRepo.findById(input.jobApplicationId)
      if (!existingApp) {
        throw new JobApplicationNotFoundError(input.jobApplicationId)
      }
    }

    const jobUrl = input.jobUrl || existingApp?.jobUrl || undefined
    let rawJobDescription = input.rawJobDescription || existingApp?.rawJobDescription || ''
    let hintJobTitle = input.jobTitle || existingApp?.jobTitle || undefined
    let hintCompany = input.company || existingApp?.company || undefined
    let source: JobSource = detectJobSource(jobUrl, rawJobDescription, input.source ?? existingApp?.source)
    const targetLanguage: TargetLanguage =
      input.targetLanguage ?? existingApp?.targetLanguage ?? 'auto'
    const customInstructions = input.customInstructions ?? existingApp?.customInstructions

    // Step 1: Fetch job description from URL when needed
    const shouldFetchUrl = Boolean(jobUrl) && (!rawJobDescription.trim() || input.refetchUrl)
    if (shouldFetchUrl && jobUrl) {
      if (existingApp) {
        await this.deps.jobApplicationRepo.markStatus(existingApp.id, 'fetching')
      }
      try {
        const fetched = await this.deps.jobPostingFetcher.fetchFromUrl(jobUrl)
        rawJobDescription = fetched.rawText
        source = fetched.source
        if (!hintJobTitle && fetched.title) hintJobTitle = fetched.title
        if (!hintCompany && fetched.company) hintCompany = fetched.company
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        if (!rawJobDescription.trim()) {
          if (existingApp) {
            await this.deps.jobApplicationRepo.markStatus(existingApp.id, 'failed', message)
          }
          throw new JobUrlFetchError(message)
        }
        warnings.push(`Could not refresh URL (${message}); used existing raw job description instead.`)
      }
    }

    if (!rawJobDescription.trim()) {
      throw new ValidationError(
        'Job description text is empty. Paste the job description or provide a publicly accessible job URL.',
      )
    }

    // Step 2: Resolve master CV
    const requestedCvId = input.parentCvId ?? existingApp?.parentCvId
    let masterCv: MasterCv | null = null
    if (requestedCvId !== undefined) {
      masterCv = await this.deps.masterCvRepo.findById(requestedCvId)
    }
    if (!masterCv) {
      masterCv = await this.deps.masterCvRepo.findDefault()
    }
    if (!masterCv) {
      throw new BaseCvNotFoundError()
    }

    // Step 3: Load AI settings & generate tailored CV
    const settings = await this.deps.aiSettingsRepo.getSettings()
    if (input.modelOverride) {
      settings.model = input.modelOverride
    }

    if (existingApp) {
      await this.deps.jobApplicationRepo.markStatus(existingApp.id, 'generating')
    }

    try {
      const { output, modelUsed } = await this.deps.cvAiEngine.tailorCv({
        masterCv,
        rawJobDescription,
        jobUrl,
        hintJobTitle,
        hintCompany,
        targetLanguage,
        customInstructions,
        settings,
      })

      const ats = computeDeterministicAtsReport(output)
      const generatedAt = new Date().toISOString()
      const resolvedLang = resolveOutputLanguage(
        targetLanguage,
        output.jobAnalysis.detectedLanguage,
        masterCv.language,
      )

      const tailoredCv = buildTailoredCvSnapshot({
        masterCv,
        aiOutput: output,
        ats,
        jobUrl,
        targetLanguage: resolvedLang,
        generatedAt,
      })

      const savePayload = {
        parentCvId: masterCv.id,
        jobTitle: output.jobAnalysis.jobTitle,
        company: output.jobAnalysis.company,
        recruiterName: output.jobAnalysis.recruiterName || undefined,
        recruiterCompany: output.jobAnalysis.recruiterCompany || undefined,
        location: output.jobAnalysis.location || undefined,
        workMode: output.jobAnalysis.workMode,
        jobUrl,
        source,
        rawJobDescription,
        targetLanguage,
        customInstructions,
        extractedRequirements: output.jobAnalysis.requirements,
        extractedResponsibilities: output.jobAnalysis.responsibilities,
        extractedNiceToHave: output.jobAnalysis.niceToHave,
        ats,
        tailoredCv,
        recruiterReply: output.recruiterReply || '',
        coverLetter: output.coverLetter || '',
        aiModel: modelUsed,
        aiGeneratedAt: generatedAt,
      }

      const saved = existingApp
        ? await this.deps.jobApplicationRepo.updateTailored(existingApp.id, savePayload)
        : await this.deps.jobApplicationRepo.createTailored(savePayload)

      return {
        jobApplicationId: saved.id,
        jobTitle: savePayload.jobTitle,
        company: savePayload.company,
        modelUsed,
        ats,
        tailoredCv,
        recruiterReply: savePayload.recruiterReply,
        coverLetter: savePayload.coverLetter,
        warnings,
      }
    } catch (err) {
      if (existingApp) {
        const message = err instanceof Error ? err.message : String(err)
        await this.deps.jobApplicationRepo.markStatus(existingApp.id, 'failed', message)
      }
      throw err
    }
  }
}
