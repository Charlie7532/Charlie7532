import type { Endpoint } from 'payload'
import { z, ZodError } from 'zod'

import { BaseCvNotFoundError, CvBuilderError, ValidationError } from '../../domain/errors'
import { TargetLanguageSchema } from '../../domain/models/cvModels'
import { OpenRouterCvAiEngine } from '../../infrastructure/ai/OpenRouterCvAiEngine'
import { PayloadAiSettingsRepository } from '../../infrastructure/payload/PayloadAiSettingsRepository'
import { PayloadMasterCvRepository } from '../../infrastructure/payload/PayloadMasterCvRepository'

const GenerateCoverLetterBodySchema = z.object({
  jobApplicationId: z.union([z.string(), z.number()]).optional(),
  parentCvId: z.union([z.string(), z.number()]).optional(),
  rawJobDescription: z.string().trim().optional(),
  jobTitle: z.string().trim().optional(),
  company: z.string().trim().optional(),
  recruiterName: z.string().trim().optional(),
  targetLanguage: TargetLanguageSchema.optional().default('auto'),
  customInstructions: z.string().trim().optional(),
})

export const generateCoverLetterEndpoint: Endpoint = {
  path: '/generate-cover-letter',
  method: 'post',
  handler: async (req) => {
    if (!req.user) {
      return Response.json(
        { success: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
        { status: 401 },
      )
    }

    let rawBody: unknown
    try {
      rawBody = await req.json?.()
    } catch {
      return Response.json(
        { success: false, code: 'INVALID_JSON', error: 'Request body must be valid JSON.' },
        { status: 400 },
      )
    }

    try {
      const input = GenerateCoverLetterBodySchema.parse(rawBody ?? {})

      let existingApp: Record<string, any> | null = null
      if (input.jobApplicationId !== undefined) {
        existingApp = (await req.payload.findByID({
          collection: 'job-applications',
          id: input.jobApplicationId,
          draft: true,
          depth: 0,
          overrideAccess: true,
        })) as Record<string, any> | null
      }

      const rawJobDescription =
        input.rawJobDescription || String(existingApp?.rawJobDescription || '').trim()
      if (!rawJobDescription) {
        throw new ValidationError(
          'Paste a job description or recruiter message before generating a cover letter.',
        )
      }

      const masterCvRepo = new PayloadMasterCvRepository(req.payload)
      const parentCvRaw = input.parentCvId ?? existingApp?.parentCv
      const parentCvId =
        parentCvRaw && typeof parentCvRaw === 'object' ? parentCvRaw.id : parentCvRaw

      const masterCv =
        (parentCvId ? await masterCvRepo.findById(parentCvId, { draft: true }) : null) ||
        (await masterCvRepo.findDefault())

      if (!masterCv) {
        throw new BaseCvNotFoundError()
      }

      const settings = await new PayloadAiSettingsRepository(req.payload).getSettings()
      const aiEngine = new OpenRouterCvAiEngine()

      const { coverLetter, recruiterReply, modelUsed } = await aiEngine.generateCoverLetterOnly({
        masterCv,
        rawJobDescription,
        jobTitle: input.jobTitle || existingApp?.jobTitle || undefined,
        company: input.company || existingApp?.company || undefined,
        recruiterName: input.recruiterName || existingApp?.recruiterName || undefined,
        targetLanguage: input.targetLanguage,
        customInstructions: input.customInstructions || existingApp?.customInstructions || undefined,
        settings,
      })

      let savedId = existingApp?.id
      if (savedId !== undefined) {
        await req.payload.update({
          collection: 'job-applications',
          id: savedId,
          draft: true,
          overrideAccess: true,
          data: {
            coverLetter,
            ...(recruiterReply ? { recruiterReply } : {}),
            aiModel: modelUsed,
            aiGeneratedAt: new Date().toISOString(),
          } as any,
        })
      } else {
        const created = await req.payload.create({
          collection: 'job-applications',
          draft: true,
          overrideAccess: true,
          data: {
            parentCv: masterCv.id,
            jobTitle: input.jobTitle || '',
            company: input.company || '',
            recruiterName: input.recruiterName || '',
            rawJobDescription,
            targetLanguage: input.targetLanguage,
            customInstructions: input.customInstructions || '',
            coverLetter,
            recruiterReply,
            aiModel: modelUsed,
            aiGeneratedAt: new Date().toISOString(),
          } as any,
        })
        savedId = created.id
      }

      return Response.json({
        success: true,
        data: {
          jobApplicationId: savedId,
          coverLetter,
          recruiterReply,
          modelUsed,
        },
      })
    } catch (error) {
      if (error instanceof ZodError) {
        return Response.json(
          {
            success: false,
            code: 'VALIDATION_ERROR',
            error: error.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join('; '),
          },
          { status: 400 },
        )
      }
      if (error instanceof CvBuilderError) {
        return Response.json(
          { success: false, code: error.code, error: error.message },
          { status: error.statusCode },
        )
      }
      req.payload.logger.error({ err: error }, '[cv-builder] Cover letter generation error')
      return Response.json(
        {
          success: false,
          code: 'INTERNAL_ERROR',
          error: error instanceof Error ? error.message : 'Unexpected error generating cover letter.',
        },
        { status: 500 },
      )
    }
  },
}
