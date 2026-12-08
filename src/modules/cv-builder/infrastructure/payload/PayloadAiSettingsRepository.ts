import type { Payload } from 'payload'

import type { AiEngineSettings } from '../../domain/models/cvModels'
import type { AiSettingsRepository } from '../../domain/ports'

type AnyDoc = Record<string, any>

export class PayloadAiSettingsRepository implements AiSettingsRepository {
  constructor(private readonly payload: Payload) {}

  async getSettings(): Promise<AiEngineSettings> {
    const envModel = process.env.OPENROUTER_MODEL?.trim() || 'google/gemini-2.5-flash'
    const envFallback = process.env.OPENROUTER_FALLBACK_MODEL?.trim() || 'openai/gpt-4o-mini'

    try {
      const settings = (await this.payload.findGlobal({
        slug: 'site-settings',
        depth: 0,
        overrideAccess: true,
      })) as AnyDoc | null

      const openRouter = settings?.openRouter
      return {
        model: openRouter?.defaultModel?.trim() || envModel,
        fallbackModel: openRouter?.fallbackModel?.trim() || envFallback,
        temperature:
          typeof openRouter?.temperature === 'number' ? openRouter.temperature : 0.25,
        globalSystemInstructions: openRouter?.cvSystemInstructions?.trim() || undefined,
      }
    } catch {
      return {
        model: envModel,
        fallbackModel: envFallback,
        temperature: 0.25,
      }
    }
  }
}
