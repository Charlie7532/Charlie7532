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

    const previousScore =
      typeof existingApp?.atsScore === 'number' ? existingApp.atsScore : undefined
    const previousMatched = existingApp?.matchedKeywords ?? []
    const previousMissing = existingApp?.missingKeywords ?? []

    try {
      const initialRun = await this.deps.cvAiEngine.tailorCv({
        masterCv,
        rawJobDescription,
        jobUrl,
        hintJobTitle,
        hintCompany,
        targetLanguage,
        customInstructions,
        ...(previousScore !== undefined
          ? {
              previousAts: {
                score: previousScore,
                matchedKeywords: previousMatched,
                missingKeywords: previousMissing,
              },
            }
          : {}),
        settings,
      })

      let output = initialRun.output
      let modelUsed = initialRun.modelUsed
      let ats = computeDeterministicAtsReport(output)

      // Regression guard: if re-optimizing scored lower than the current ATS score, retry once with dropped keywords
      if (previousScore !== undefined && ats.score < previousScore) {
        const currentMatchedLower = new Set(ats.matchedKeywords.map((k) => k.toLowerCase()))
        const droppedKeywords = previousMatched.filter(
          (k) => !currentMatchedLower.has(k.toLowerCase()),
        )

        try {
          const retryRun = await this.deps.cvAiEngine.tailorCv({
            masterCv,
            rawJobDescription,
            jobUrl,
            hintJobTitle,
            hintCompany,
            targetLanguage,
            customInstructions,
            previousAts: {
              score: previousScore,
              matchedKeywords: previousMatched,
              missingKeywords: [
                ...previousMissing,
                ...ats.missingKeywords.map((m) => m.keyword),
              ],
              droppedKeywords,
            },
            settings,
          })
          const retryAts = computeDeterministicAtsReport(retryRun.output)
          if (retryAts.score > ats.score) {
            output = retryRun.output
            modelUsed = retryRun.modelUsed
            ats = retryAts
          }
        } catch {
          // Keep initial run result if retry fails
        }
      }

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

      // Never downgrade an existing higher-scoring CV on re-optimization
      if (existingApp && previousScore !== undefined && ats.score < previousScore) {
        await this.deps.jobApplicationRepo.markStatus(existingApp.id, 'completed')
        warnings.push(
          `Kept existing CV (${previousScore}/100) because the new optimization candidate scored ${ats.score}/100. Add missing skills to your CV or refine Custom Tailoring Instructions to push past ${previousScore}%.`,
        )

        return {
          jobApplicationId: existingApp.id,
          linkedCvId: masterCv.id,
          linkedCvSlug: masterCv.slug,
          cvAction: 'kept',
          jobTitle: existingApp.jobTitle || output.jobAnalysis.jobTitle,
          company: existingApp.company || output.jobAnalysis.company,
          modelUsed,
          ats: {
            ...ats,
            score: previousScore,
          },
          tailoredCv,
          recruiterReply: output.recruiterReply || '',
          coverLetter: output.coverLetter || '',
          warnings,
        }
      }

      // Copy-on-Optimize: if the linked CV is a baseline/default CV or shared with another job application,
      // clone it into a new CV in the CV's collection and optimize the copy; otherwise optimize it in place.
      const otherLinkedApps = await this.deps.jobApplicationRepo.countByParentCvId(
        masterCv.id,
        existingApp?.id,
      )
      const shouldClone = masterCv.isDefault || otherLinkedApps > 0
      const cvTitle = [output.jobAnalysis.jobTitle, output.jobAnalysis.company]
        .filter(Boolean)
        .join(' — ') || masterCv.title

      const savedCv = await this.deps.masterCvRepo.saveTailoredCv({
        sourceCvId: masterCv.id,
        mode: shouldClone ? 'clone' : 'update',
        title: cvTitle,
        template: existingApp?.template || masterCv.template,
        locale: resolvedLang,
        tailoredCv,
      })

      const savePayload = {
        parentCvId: savedCv.id,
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
        linkedCvId: savedCv.id,
        linkedCvSlug: savedCv.slug,
        cvAction: shouldClone ? 'cloned' : 'updated',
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
