import type { Endpoint } from 'payload'
import { ZodError } from 'zod'

import { CvBuilderError } from '../../domain/errors'
import { GenerateTailoredCvInputSchema } from '../../domain/models/cvModels'
import { GenerateTailoredCvUseCase } from '../../domain/useCases/generateTailoredCv'
import { OpenRouterCvAiEngine } from '../../infrastructure/ai/OpenRouterCvAiEngine'
import { HttpJobPostingFetcher } from '../../infrastructure/fetchers/HttpJobPostingFetcher'
import { PayloadAiSettingsRepository } from '../../infrastructure/payload/PayloadAiSettingsRepository'
import { PayloadJobApplicationRepository } from '../../infrastructure/payload/PayloadJobApplicationRepository'
import { PayloadMasterCvRepository } from '../../infrastructure/payload/PayloadMasterCvRepository'

export const generateCvEndpoint: Endpoint = {
  path: '/generate-cv',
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
      const input = GenerateTailoredCvInputSchema.parse(rawBody ?? {})

      const useCase = new GenerateTailoredCvUseCase({
        masterCvRepo: new PayloadMasterCvRepository(req.payload),
        jobApplicationRepo: new PayloadJobApplicationRepository(req.payload),
        aiSettingsRepo: new PayloadAiSettingsRepository(req.payload),
        jobPostingFetcher: new HttpJobPostingFetcher(),
        cvAiEngine: new OpenRouterCvAiEngine(),
      })

      const result = await useCase.execute(input)

      return Response.json({
        success: true,
        data: result,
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
          {
            success: false,
            code: error.code,
            error: error.message,
          },
          { status: error.statusCode },
        )
      }

      req.payload.logger.error({ err: error }, '[cv-builder] Unexpected error generating tailored CV')
      return Response.json(
        {
          success: false,
          code: 'INTERNAL_ERROR',
          error: error instanceof Error ? error.message : 'Unexpected error generating tailored CV.',
        },
        { status: 500 },
      )
    }
  },
}
