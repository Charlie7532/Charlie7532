import { describe, expect, it, vi } from 'vitest'

import { BaseCvNotFoundError, JobUrlFetchError } from '../../src/modules/cv-builder/domain/errors'
import type {
  AiTailoringOutput,
  MasterCv,
} from '../../src/modules/cv-builder/domain/models/cvModels'
import type {
  AiSettingsRepository,
  CvAiEngine,
  JobApplicationRepository,
  JobApplicationSavePayload,
  JobPostingFetcher,
  MasterCvRepository,
} from '../../src/modules/cv-builder/domain/ports'
import {
  computeDeterministicAtsReport,
  detectJobSource,
} from '../../src/modules/cv-builder/domain/rules/atsScoringRules'
import { GenerateTailoredCvUseCase } from '../../src/modules/cv-builder/domain/useCases/generateTailoredCv'

const FRED_ENGEL_MESSAGE = `If you are in the market for something like this send me your updated resume and I will be in touch. I have an exciting opportunity that may be a great fit for your background in AI automation and enterprise integrations.
The company is looking for someone who can develop AI-driven workflows, automate business processes, and integrate AI solutions into existing CRM platforms and enterprise systems.
Best,
Fred Engel
Tews Company

Fred Engel
Sourcing top talent to assist TEWS clients with all their staffing needs!`

const SAMPLE_MASTER_CV: MasterCv = {
  id: 1,
  title: 'Master CV — AI Automation & Full-Stack Engineer',
  language: 'en',
  isDefault: true,
  candidate: {
    fullName: 'Charlie Developer',
    headline: 'Senior AI Automation & Full-Stack Engineer',
    email: 'charlie@example.com',
    location: 'Medellín, Colombia (Remote)',
    linkedinUrl: 'https://linkedin.com/in/charlie',
  },
  summary:
    'Senior full-stack and AI automation engineer with 8+ years building TypeScript/Python platforms, AI-driven workflows, and CRM/ERP enterprise integrations.',
  experiences: [
    {
      id: 'exp-1',
      title: 'Lead AI Automation Engineer',
      company: 'Acme Automation',
      location: 'Remote',
      startDate: '2023-01',
      endDate: 'Present',
      isCurrent: true,
      description: 'Architected AI-driven workflows and CRM integrations for enterprise clients.',
      highlights: [
        'Built AI-driven workflows integrating LLMs with HubSpot and Salesforce CRM, reducing manual lead triage by 68%.',
        'Automated 12+ enterprise business processes via event-driven Node.js and Python pipelines processing 40k+ records/day.',
      ],
      technologies: ['TypeScript', 'Python', 'OpenRouter', 'HubSpot API', 'n8n'],
    },
  ],
  skillGroups: [
    {
      category: 'AI & Automation',
      skills: ['AI-driven workflows', 'LLM Orchestration', 'n8n', 'RAG'],
    },
    {
      category: 'Enterprise & CRM Integrations',
      skills: ['CRM Integration', 'HubSpot API', 'REST/Webhooks', 'Enterprise Systems'],
    },
  ],
  projects: [
    {
      id: 'portfolio:10',
      name: 'Enterprise CRM AI Copilot',
      role: 'Architect',
      summary: 'Automated lead scoring and CRM enrichment pipeline.',
      technologies: ['TypeScript', 'Python', 'HubSpot API'],
      source: 'portfolio',
    },
  ],
  education: [
    {
      institution: 'National University',
      credential: 'B.Sc. Systems Engineering',
      type: 'degree',
      endDate: '2018-06',
    },
  ],
  languages: [
    { language: 'English', proficiency: 'fluent' },
    { language: 'Spanish', proficiency: 'native' },
  ],
}

const SAMPLE_AI_OUTPUT: AiTailoringOutput = {
  jobAnalysis: {
    jobTitle: 'AI Automation & Enterprise Integrations Engineer',
    company: 'Tews Company (Client)',
    recruiterName: 'Fred Engel',
    recruiterCompany: 'Tews Company',
    location: '',
    workMode: 'unspecified',
    detectedLanguage: 'en',
    requirements: [
      'Experience developing AI-driven workflows',
      'Track record automating business processes',
      'Hands-on integration of AI solutions with CRM platforms and enterprise systems',
    ],
    responsibilities: [
      'Develop AI-driven workflows for enterprise operations',
      'Automate cross-functional business processes',
      'Integrate AI capabilities into existing CRM platforms',
    ],
    niceToHave: ['Salesforce', 'SAP ERP'],
    targetKeywords: [
      'AI automation',
      'AI-driven workflows',
      'business process automation',
      'CRM platforms',
      'enterprise integrations',
      'SAP ERP',
    ],
  },
  atsAnalysis: {
    experienceAlignmentScore: 92,
    matchedKeywords: [
      'AI automation',
      'AI-driven workflows',
      'CRM platforms',
      'enterprise integrations',
    ],
    missingKeywords: [
      {
        keyword: 'SAP ERP',
        importance: 'preferred',
        suggestion: 'Mention any ERP integration experience in your Master CV if applicable.',
      },
    ],
    recommendations: [
      'Highlight specific CRM platforms (e.g., HubSpot, Salesforce) in your opening summary.',
      'Ask Fred Engel which specific CRM/ERP stack the client uses before the technical screen.',
    ],
  },
  tailoredCv: {
    headline: 'AI Automation & Enterprise Integrations Engineer',
    summary:
      'Senior AI automation engineer specializing in AI-driven workflows, business process automation, and enterprise integrations with CRM platforms.',
    skills: [
      {
        category: 'AI Automation & Workflows',
        skills: [
          { name: 'AI automation', matched: true },
          { name: 'AI-driven workflows', matched: true },
          { name: 'LLM Orchestration', matched: true },
        ],
      },
      {
        category: 'Enterprise & CRM Integrations',
        skills: [
          { name: 'CRM platforms', matched: true },
          { name: 'Enterprise integrations', matched: true },
          { name: 'HubSpot API', matched: true },
        ],
      },
    ],
    experiences: [
      {
        sourceExperienceId: 'exp-1',
        title: 'Lead AI Automation Engineer',
        company: 'Acme Automation',
        location: 'Remote',
        startDate: '2023-01',
        endDate: 'Present',
        relevanceScore: 96,
        summary: 'Led AI automation and enterprise CRM integration initiatives.',
        highlights: [
          'Developed AI-driven workflows integrating LLMs into HubSpot and Salesforce CRM platforms, reducing manual lead triage by 68%.',
          'Delivered business process automation across 12+ enterprise systems, reliably processing 40k+ records/day.',
        ],
        technologies: ['TypeScript', 'Python', 'HubSpot API', 'n8n'],
      },
    ],
    projects: [
      {
        sourceProjectId: 'portfolio:10',
        name: 'Enterprise CRM AI Copilot',
        role: 'Architect',
        url: '',
        summary: 'Automated lead scoring and CRM enrichment pipeline.',
        highlights: ['Integrated LLM workflows directly with enterprise CRM webhooks.'],
        technologies: ['TypeScript', 'Python', 'HubSpot API'],
      },
    ],
    education: [
      {
        institution: 'National University',
        credential: 'B.Sc. Systems Engineering',
        period: '2018',
        details: '',
      },
    ],
    languages: [
      { language: 'English', proficiency: 'Fluent' },
      { language: 'Spanish', proficiency: 'Native' },
    ],
  },
  recruiterReply:
    'Hi Fred, thanks for reaching out! My background aligns closely with AI-driven workflows, business process automation, and CRM/enterprise integrations. I have attached my updated resume tailored to this role and would love to connect to learn more about the team and stack.',
  coverLetter:
    'I am excited to express my interest in the AI Automation & Enterprise Integrations role. Over the past 6+ years, I have architected data-first platforms and AI-driven workflows that connect enterprise systems and automate complex operational bottlenecks.\n\nMost recently, I led the consolidation of 230+ legacy spreadsheets into a governed, MCP-ready central data platform and shipped PaintPulse, reducing quoting turnaround from 2 days to 20 seconds.\n\nI would welcome the opportunity to discuss how my experience with AI workflow automation, CRM integrations, and clean enterprise architecture can deliver immediate impact for your client.',
}

describe('cv-builder domain rules', () => {
  it('detects input source accurately for LinkedIn URLs, generic URLs, and recruiter messages', () => {
    expect(detectJobSource('https://www.linkedin.com/jobs/view/123456789/')).toBe('linkedin_url')
    expect(detectJobSource('https://boards.greenhouse.io/company/jobs/999')).toBe('job_url')
    expect(detectJobSource(undefined, FRED_ENGEL_MESSAGE)).toBe('recruiter_message')
    expect(detectJobSource(undefined, 'Senior Backend Engineer - Python & Postgres')).toBe('manual')
  })

  it('deterministically verifies matched and missing ATS keywords against tailored CV text', () => {
    const report = computeDeterministicAtsReport(SAMPLE_AI_OUTPUT)

    expect(report.matchedKeywords).toContain('AI automation')
    expect(report.matchedKeywords).toContain('AI-driven workflows')
    expect(report.matchedKeywords).toContain('CRM platforms')
    expect(report.missingKeywords.map((m) => m.keyword)).toContain('SAP ERP')
    expect(report.score).toBeGreaterThanOrEqual(75)
    expect(report.score).toBeLessThanOrEqual(100)
    expect(report.breakdown.impactAndClarity).toBeGreaterThanOrEqual(75)
  })
})

describe('GenerateTailoredCvUseCase', () => {
  function createMocks() {
    const savedPayloads: JobApplicationSavePayload[] = []

    const masterCvRepo: MasterCvRepository = {
      findById: vi.fn(async () => SAMPLE_MASTER_CV),
      findDefault: vi.fn(async () => SAMPLE_MASTER_CV),
      saveTailoredCv: vi.fn(async (params) => ({
        id: params.mode === 'clone' ? 99 : params.sourceCvId,
        slug: params.mode === 'clone' ? 'P00-122603' : 'P00-122601',
        versionCode: params.mode === 'clone' ? '122603' : '122601',
        template: params.template || 'P00',
      })),
    }

    const jobApplicationRepo: JobApplicationRepository = {
      findById: vi.fn(async () => null),
      countByParentCvId: vi.fn(async () => 0),
      markStatus: vi.fn(async () => undefined),
      createTailored: vi.fn(async (payload) => {
        savedPayloads.push(payload)
        return { id: 42 }
      }),
      updateTailored: vi.fn(async (id, payload) => {
        savedPayloads.push(payload)
        return { id }
      }),
    }

    const aiSettingsRepo: AiSettingsRepository = {
      getSettings: vi.fn(async () => ({
        model: 'google/gemini-2.5-flash',
        fallbackModel: 'openai/gpt-4o-mini',
        temperature: 0.25,
      })),
    }

    const jobPostingFetcher: JobPostingFetcher = {
      fetchFromUrl: vi.fn(async (url) => ({
        url,
        source: 'linkedin_url' as const,
        title: 'AI Automation Engineer',
        company: 'Acme Corp',
        rawText: 'Build AI-driven workflows and CRM integrations.',
      })),
    }

    const cvAiEngine: CvAiEngine = {
      tailorCv: vi.fn(async () => ({
        output: SAMPLE_AI_OUTPUT,
        modelUsed: 'google/gemini-2.5-flash',
      })),
    }

    return {
      savedPayloads,
      deps: {
        masterCvRepo,
        jobApplicationRepo,
        aiSettingsRepo,
        jobPostingFetcher,
        cvAiEngine,
      },
    }
  }

  it('generates a tailored, ATS-scored CV and recruiter reply from Fred Engel recruiter message', async () => {
    const { deps, savedPayloads } = createMocks()
    const useCase = new GenerateTailoredCvUseCase(deps)

    const result = await useCase.execute({
      rawJobDescription: FRED_ENGEL_MESSAGE,
      refetchUrl: false,
    })

    expect(result.jobApplicationId).toBe(42)
    expect(result.jobTitle).toBe('AI Automation & Enterprise Integrations Engineer')
    expect(result.company).toBe('Tews Company (Client)')
    expect(result.ats.score).toBeGreaterThanOrEqual(75)
    expect(result.tailoredCv.schemaVersion).toBe('1.0')
    expect(result.tailoredCv.candidate.fullName).toBe('Charlie Developer')
    expect(result.recruiterReply).toContain('Fred')

    expect(savedPayloads).toHaveLength(1)
    expect(savedPayloads[0]?.source).toBe('recruiter_message')
    expect(savedPayloads[0]?.recruiterName).toBe('Fred Engel')
    expect(savedPayloads[0]?.recruiterCompany).toBe('Tews Company')
  })

  it('fetches public LinkedIn URL when rawJobDescription is not provided', async () => {
    const { deps } = createMocks()
    const useCase = new GenerateTailoredCvUseCase(deps)

    const result = await useCase.execute({
      jobUrl: 'https://www.linkedin.com/jobs/view/4012345678/',
      refetchUrl: false,
    })

    expect(deps.jobPostingFetcher.fetchFromUrl).toHaveBeenCalledWith(
      'https://www.linkedin.com/jobs/view/4012345678/',
    )
    expect(result.jobApplicationId).toBe(42)
  })

  it('throws JobUrlFetchError when LinkedIn URL is gated and no fallback description exists', async () => {
    const { deps } = createMocks()
    deps.jobPostingFetcher.fetchFromUrl = vi.fn(async () => {
      throw new JobUrlFetchError('LinkedIn requires login.')
    })

    const useCase = new GenerateTailoredCvUseCase(deps)

    await expect(
      useCase.execute({
        jobUrl: 'https://www.linkedin.com/jobs/view/4012345678/',
        refetchUrl: false,
      }),
    ).rejects.toBeInstanceOf(JobUrlFetchError)
  })

  it('throws BaseCvNotFoundError when no Master CV exists', async () => {
    const { deps } = createMocks()
    deps.masterCvRepo.findDefault = vi.fn(async () => null)

    const useCase = new GenerateTailoredCvUseCase(deps)

    await expect(
      useCase.execute({
        rawJobDescription: FRED_ENGEL_MESSAGE,
        refetchUrl: false,
      }),
    ).rejects.toBeInstanceOf(BaseCvNotFoundError)
  })

  it('clones the CV when it is shared with another job application', async () => {
    const { deps, savedPayloads } = createMocks()
    deps.masterCvRepo.findById = vi.fn(async () => ({
      ...SAMPLE_MASTER_CV,
      id: 6,
      slug: 'P00-122601',
      isDefault: false,
    }))
    deps.jobApplicationRepo.findById = vi.fn(async () => ({
      id: 2,
      parentCvId: 6,
      rawJobDescription: FRED_ENGEL_MESSAGE,
    }))
    deps.jobApplicationRepo.countByParentCvId = vi.fn(async () => 1)

    const useCase = new GenerateTailoredCvUseCase(deps)
    const result = await useCase.execute({ jobApplicationId: 2, refetchUrl: false })

    expect(result.cvAction).toBe('cloned')
    expect(result.linkedCvId).toBe(99)
    expect(deps.masterCvRepo.saveTailoredCv).toHaveBeenCalledWith(
      expect.objectContaining({ sourceCvId: 6, mode: 'clone' }),
    )
    expect(savedPayloads[0]?.parentCvId).toBe(99)
  })

  it('updates the linked CV in place when it is exclusive to this job application', async () => {
    const { deps, savedPayloads } = createMocks()
    deps.masterCvRepo.findById = vi.fn(async () => ({
      ...SAMPLE_MASTER_CV,
      id: 6,
      slug: 'P00-122601',
      isDefault: false,
    }))
    deps.jobApplicationRepo.findById = vi.fn(async () => ({
      id: 2,
      parentCvId: 6,
      rawJobDescription: FRED_ENGEL_MESSAGE,
    }))
    deps.jobApplicationRepo.countByParentCvId = vi.fn(async () => 0)

    const useCase = new GenerateTailoredCvUseCase(deps)
    const result = await useCase.execute({ jobApplicationId: 2, refetchUrl: false })

    expect(result.cvAction).toBe('updated')
    expect(result.linkedCvId).toBe(6)
    expect(deps.masterCvRepo.saveTailoredCv).toHaveBeenCalledWith(
      expect.objectContaining({ sourceCvId: 6, mode: 'update' }),
    )
    expect(savedPayloads[0]?.parentCvId).toBe(6)
  })

  it('keeps existing CV and prevents ATS score downgrade when regeneration scores lower', async () => {
    const { deps } = createMocks()
    deps.masterCvRepo.findById = vi.fn(async () => ({
      ...SAMPLE_MASTER_CV,
      id: 6,
      slug: 'P00-122601',
      isDefault: false,
    }))
    deps.jobApplicationRepo.findById = vi.fn(async () => ({
      id: 2,
      parentCvId: 6,
      jobTitle: 'AI Automation Engineer',
      company: 'Tews Company',
      rawJobDescription: FRED_ENGEL_MESSAGE,
      atsScore: 98,
      matchedKeywords: ['AI automation', 'AI-driven workflows'],
    }))

    const useCase = new GenerateTailoredCvUseCase(deps)
    const result = await useCase.execute({ jobApplicationId: 2, refetchUrl: false })

    expect(result.cvAction).toBe('kept')
    expect(result.ats.score).toBe(98)
    expect(result.warnings[0]).toContain('Kept existing CV (98/100)')
    expect(deps.masterCvRepo.saveTailoredCv).not.toHaveBeenCalled()
    expect(deps.jobApplicationRepo.updateTailored).not.toHaveBeenCalled()
    expect(deps.cvAiEngine.tailorCv).toHaveBeenCalledTimes(2)
  })
})
