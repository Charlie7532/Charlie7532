import { AiProviderError } from '../../domain/errors'
import {
  AiTailoringOutputSchema,
  type AiEngineSettings,
  type AiTailoringOutput,
  type MasterCv,
  type TargetLanguage,
} from '../../domain/models/cvModels'
import type { CvAiEngine, PreviousAtsContext } from '../../domain/ports'

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim()
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  if (fenceMatch?.[1]) return fenceMatch[1].trim()
  const firstBrace = trimmed.indexOf('{')
  const lastBrace = trimmed.lastIndexOf('}')
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1)
  }
  return trimmed
}

function buildSystemPrompt(globalInstructions?: string): string {
  const base = `You are an elite Technical Recruiter, ATS Optimization Specialist, and Executive Resume Writer.
Your job is to analyze a target job description (which may be a full posting, a LinkedIn job listing, or a short recruiter outreach message) and tailor a candidate's Master CV into an ATS-optimized, role-specific CV.

STRICT GROUNDING RULES (NEVER VIOLATE):
1. NEVER fabricate employers, job titles, dates, degrees, certifications, projects, metrics, or technologies not present in the Master CV.
2. You MAY rephrase, prioritize, reorder, and highlight real experience from the Master CV using exact ATS keywords from the job description when the candidate genuinely has that experience.
3. If the job description asks for a skill/tool/requirement that is NOT in the Master CV, DO NOT add it to the tailored CV. Instead, report it honestly under "atsAnalysis.missingKeywords" with an actionable suggestion.
4. Keep bullet points concise, action-verb led, ATS-scannable (plain text, no emojis or fancy unicode bullets), and preserve any real metrics from the Master CV.
5. If the input is a short recruiter message (e.g. from a staffing agency), infer a clean, realistic "jobTitle" from the described role, set "company" to the hiring company or "<Agency> (Client)", populate "recruiterName" and "recruiterCompany", and write a concise, ready-to-send "recruiterReply".
6. Output ONLY valid JSON matching the exact schema specified. No markdown prose outside JSON.`

  return globalInstructions?.trim()
    ? `${base}\n\nADDITIONAL USER PREFERENCES:\n${globalInstructions.trim()}`
    : base
}

function buildUserPrompt(params: {
  masterCv: MasterCv
  rawJobDescription: string
  jobUrl?: string
  hintJobTitle?: string
  hintCompany?: string
  targetLanguage: TargetLanguage
  customInstructions?: string
  previousAts?: PreviousAtsContext
}): string {
  const languageDirective =
    params.targetLanguage === 'auto'
      ? 'Match the primary language of the job description (English "en" or Spanish "es").'
      : `Write the tailored CV and recruiterReply strictly in ${params.targetLanguage === 'es' ? 'Spanish ("es")' : 'English ("en")'}.`

  return JSON.stringify(
    {
      task: params.previousAts
        ? `RE-OPTIMIZE the CV to IMPROVE upon the current ATS score of ${params.previousAts.score}/100. You MUST preserve all previously matched keywords and quantified metrics from the CV while naturally weaving in any genuine missing or dropped keywords backed by the candidate's real experience. Never degrade keyword coverage or omit metrics.`
        : 'Analyze the job description and produce a strictly grounded, ATS-optimized tailored CV.',
      languageDirective,
      customInstructions: params.customInstructions || null,
      previousAtsOptimizationContext: params.previousAts
        ? {
            currentScore: params.previousAts.score,
            mustPreserveMatchedKeywords: params.previousAts.matchedKeywords,
            targetMissingKeywordsToAddressIfGrounded: params.previousAts.missingKeywords,
            ...(params.previousAts.droppedKeywords?.length
              ? { droppedKeywordsToRestore: params.previousAts.droppedKeywords }
              : {}),
          }
        : null,
      hints: {
        jobUrl: params.jobUrl || null,
        jobTitle: params.hintJobTitle || null,
        company: params.hintCompany || null,
      },
      jobDescription: params.rawJobDescription,
      masterCv: params.masterCv,
      requiredJsonSchema: {
        jobAnalysis: {
          jobTitle: 'string (concise role title)',
          company: 'string (company or staffing agency client)',
          recruiterName: 'string (empty if none)',
          recruiterCompany: 'string (empty if none)',
          location: 'string (empty if unspecified)',
          workMode: '"remote" | "hybrid" | "onsite" | "unspecified"',
          detectedLanguage: '"en" | "es"',
          requirements: ['string'],
          responsibilities: ['string'],
          niceToHave: ['string'],
          targetKeywords: ['10-20 high-signal ATS keywords/phrases from the job description'],
        },
        atsAnalysis: {
          experienceAlignmentScore: 'number 0-100',
          matchedKeywords: ['keywords from targetKeywords genuinely backed by Master CV and present in tailoredCv'],
          missingKeywords: [
            {
              keyword: 'string',
              importance: '"required" | "preferred"',
              suggestion: 'string (actionable advice without fabricating)',
            },
          ],
          recommendations: ['3-6 specific, actionable recommendations for the candidate'],
        },
        tailoredCv: {
          headline: 'string (role-targeted headline)',
          summary: 'string (3-4 sentence ATS-optimized professional summary)',
          skills: [
            {
              category: 'string (ordered by relevance to JD)',
              skills: [{ name: 'string', matched: 'boolean (true if relevant to JD)' }],
            },
          ],
          experiences: [
            {
              sourceExperienceId: 'string (matching masterCv.experiences[].id)',
              title: 'string',
              company: 'string',
              location: 'string',
              startDate: 'string (YYYY-MM)',
              endDate: 'string (YYYY-MM or Present)',
              relevanceScore: 'number 0-100',
              summary: 'string (1-2 sentence role context tailored to JD)',
              highlights: ['3-5 ATS-optimized achievement bullets grounded in Master CV'],
              technologies: ['string'],
            },
          ],
          projects: [
            {
              sourceProjectId: 'string (matching masterCv.projects[].id)',
              name: 'string',
              role: 'string',
              url: 'string',
              summary: 'string',
              highlights: ['1-3 outcome bullets'],
              technologies: ['string'],
            },
          ],
          education: [
            {
              institution: 'string',
              credential: 'string',
              period: 'string',
              details: 'string',
            },
          ],
          languages: [{ language: 'string', proficiency: 'string' }],
        },
        recruiterReply:
          'string (brief, professional 3-5 sentence reply/DM tailored to the role and recruiter if mentioned)',
        coverLetter:
          'string (3 concise, high-impact paragraphs separated by blank lines for a formal 1-page cover letter strictly grounded in Master CV achievements — no greeting/signature header needed, just the body paragraphs)',
      },
    },
    null,
    2,
  )
}

export class OpenRouterCvAiEngine implements CvAiEngine {
  constructor(
    private readonly apiKey: string | undefined = process.env.OPENROUTER_API_KEY,
    private readonly siteUrl: string = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
    private readonly appName: string = 'Portfolio CV Builder',
  ) {}

  async tailorCv(params: {
    masterCv: MasterCv
    rawJobDescription: string
    jobUrl?: string
    hintJobTitle?: string
    hintCompany?: string
    targetLanguage: TargetLanguage
    customInstructions?: string
    previousAts?: PreviousAtsContext
    settings: AiEngineSettings
  }): Promise<{ output: AiTailoringOutput; modelUsed: string }> {
    if (!this.apiKey?.trim()) {
      throw new AiProviderError(
        'OPENROUTER_API_KEY is not configured. Add OPENROUTER_API_KEY to your .env.local file and restart the server.',
        500,
      )
    }

    const modelsToTry = [params.settings.model, params.settings.fallbackModel].filter(
      (m, idx, arr): m is string => Boolean(m?.trim()) && arr.indexOf(m) === idx,
    )

    if (modelsToTry.length === 0) {
      modelsToTry.push('google/gemini-2.5-flash')
    }

    let lastError: Error | null = null

    for (const model of modelsToTry) {
      try {
        const output = await this.callModel(model, params)
        return { output, modelUsed: model }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err))
      }
    }

    throw new AiProviderError(
      `OpenRouter CV generation failed (${modelsToTry.join(', ')}): ${lastError?.message || 'Unknown error'}`,
      502,
    )
  }

  private async callModel(
    model: string,
    params: {
      masterCv: MasterCv
      rawJobDescription: string
      jobUrl?: string
      hintJobTitle?: string
      hintCompany?: string
      targetLanguage: TargetLanguage
      customInstructions?: string
      previousAts?: PreviousAtsContext
      settings: AiEngineSettings
    },
  ): Promise<AiTailoringOutput> {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': this.siteUrl,
        'X-Title': this.appName,
      },
      body: JSON.stringify({
        model,
        temperature: params.settings.temperature,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: buildSystemPrompt(params.settings.globalSystemInstructions),
          },
          {
            role: 'user',
            content: buildUserPrompt(params),
          },
        ],
      }),
    })

    if (!response.ok) {
      const errText = await response.text().catch(() => '')
      throw new AiProviderError(
        `OpenRouter returned HTTP ${response.status}: ${errText.slice(0, 300)}`,
        response.status >= 400 && response.status < 500 ? response.status : 502,
      )
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
      error?: { message?: string }
    }

    if (data.error?.message) {
      throw new AiProviderError(`OpenRouter error: ${data.error.message}`, 502)
    }

    const rawContent = data.choices?.[0]?.message?.content
    if (!rawContent) {
      throw new AiProviderError('OpenRouter returned an empty response.', 502)
    }

    let parsedJson: unknown
    try {
      parsedJson = JSON.parse(stripCodeFences(rawContent))
    } catch {
      throw new AiProviderError('OpenRouter returned invalid JSON that could not be parsed.', 502)
    }

    const validated = AiTailoringOutputSchema.safeParse(parsedJson)
    if (!validated.success) {
      throw new AiProviderError(
        `OpenRouter output did not match CV schema: ${validated.error.issues
          .slice(0, 3)
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ')}`,
        502,
      )
    }

    return validated.data
  }

  async generateCoverLetterOnly(params: {
    masterCv: MasterCv
    rawJobDescription: string
    jobTitle?: string
    company?: string
    recruiterName?: string
    targetLanguage: TargetLanguage
    customInstructions?: string
    settings: AiEngineSettings
  }): Promise<{ coverLetter: string; recruiterReply: string; modelUsed: string }> {
    if (!this.apiKey?.trim()) {
      throw new AiProviderError(
        'OPENROUTER_API_KEY is not configured. Add OPENROUTER_API_KEY to your .env.local file and restart the server.',
        500,
      )
    }

    const modelsToTry = [params.settings.model, params.settings.fallbackModel].filter(
      (m, idx, arr): m is string => Boolean(m?.trim()) && arr.indexOf(m) === idx,
    )
    if (modelsToTry.length === 0) modelsToTry.push('openai/gpt-4o-mini')

    const languageDirective =
      params.targetLanguage === 'auto'
        ? 'Match the primary language of the job description (English or Spanish).'
        : `Write strictly in ${params.targetLanguage === 'es' ? 'Spanish' : 'English'}.`

    let lastError: Error | null = null
    for (const model of modelsToTry) {
      try {
        const response = await fetch(OPENROUTER_API_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': this.siteUrl,
            'X-Title': this.appName,
          },
          body: JSON.stringify({
            model,
            temperature: params.settings.temperature,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'system',
                content:
                  'You are an executive technical resume and cover letter writer. Write strictly grounded, high-impact cover letters using ONLY real facts and metrics from the candidate Master CV. Never fabricate employers, metrics, or skills. Output ONLY valid JSON: { "coverLetter": string, "recruiterReply": string }.',
              },
              {
                role: 'user',
                content: JSON.stringify(
                  {
                    task: 'Write a formal 3-paragraph cover letter body (separated by blank lines, no greeting/signature header) and a brief 3-4 sentence recruiter reply/DM.',
                    languageDirective,
                    customInstructions: params.customInstructions || null,
                    roleContext: {
                      jobTitle: params.jobTitle || null,
                      company: params.company || null,
                      recruiterName: params.recruiterName || null,
                    },
                    jobDescription: params.rawJobDescription,
                    masterCv: params.masterCv,
                  },
                  null,
                  2,
                ),
              },
            ],
          }),
        })

        if (!response.ok) {
          const errText = await response.text().catch(() => '')
          throw new AiProviderError(`OpenRouter HTTP ${response.status}: ${errText.slice(0, 200)}`, 502)
        }

        const data = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>
          error?: { message?: string }
        }
        if (data.error?.message) throw new AiProviderError(data.error.message, 502)

        const rawContent = data.choices?.[0]?.message?.content
        if (!rawContent) throw new AiProviderError('Empty OpenRouter response.', 502)

        const parsed = JSON.parse(stripCodeFences(rawContent)) as {
          coverLetter?: unknown
          recruiterReply?: unknown
        }
        const coverLetter = typeof parsed.coverLetter === 'string' ? parsed.coverLetter.trim() : ''
        const recruiterReply =
          typeof parsed.recruiterReply === 'string' ? parsed.recruiterReply.trim() : ''

        if (!coverLetter) {
          throw new AiProviderError('OpenRouter returned an empty coverLetter.', 502)
        }

        return { coverLetter, recruiterReply, modelUsed: model }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err))
      }
    }

    throw new AiProviderError(
      `OpenRouter cover letter generation failed: ${lastError?.message || 'Unknown error'}`,
      502,
    )
  }
}
