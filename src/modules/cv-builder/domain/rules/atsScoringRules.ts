import type {
  AiTailoringOutput,
  AtsReport,
  JobSource,
  MasterCv,
  TailoredCvDocument,
} from '../models/cvModels'

export function normalizeKeyword(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#./\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function deduplicateStrings(items: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const item of items) {
    const trimmed = item.trim()
    if (!trimmed) continue
    const key = normalizeKeyword(trimmed)
    if (!key || seen.has(key)) continue
    seen.add(key)
    result.push(trimmed)
  }
  return result
}

export function detectJobSource(jobUrl?: string, rawText?: string, explicit?: JobSource): JobSource {
  if (explicit && explicit !== 'manual') return explicit
  if (jobUrl) {
    try {
      const hostname = new URL(jobUrl).hostname.toLowerCase()
      if (hostname.includes('linkedin.com')) return 'linkedin_url'
      return 'job_url'
    } catch {
      // fall through to text heuristics
    }
  }
  if (rawText) {
    const lower = rawText.toLowerCase()
    if (
      lower.includes('send me your updated resume') ||
      lower.includes('if you are in the market') ||
      lower.includes('sourcing top talent') ||
      lower.includes('staffing') ||
      lower.includes('recruiter')
    ) {
      return 'recruiter_message'
    }
  }
  return explicit ?? 'manual'
}

function collectTailoredCvText(aiOutput: AiTailoringOutput): string {
  const parts: string[] = [
    aiOutput.tailoredCv.headline,
    aiOutput.tailoredCv.summary,
    ...aiOutput.tailoredCv.skills.flatMap((g) => [g.category, ...g.skills.map((s) => s.name)]),
    ...aiOutput.tailoredCv.experiences.flatMap((exp) => [
      exp.title,
      exp.company,
      exp.summary,
      ...exp.highlights,
      ...exp.technologies,
    ]),
    ...aiOutput.tailoredCv.projects.flatMap((proj) => [
      proj.name,
      proj.role,
      proj.summary,
      ...proj.highlights,
      ...proj.technologies,
    ]),
    ...aiOutput.tailoredCv.education.flatMap((edu) => [edu.credential, edu.institution, edu.details]),
  ]
  return normalizeKeyword(parts.filter(Boolean).join(' '))
}

function keywordPresentInText(normalizedText: string, keyword: string): boolean {
  const norm = normalizeKeyword(keyword)
  if (!norm) return false
  if (normalizedText.includes(norm)) return true
  // For multi-word phrases like "AI-driven workflows", also allow all significant tokens present
  const tokens = norm.split(' ').filter((t) => t.length >= 3)
  if (tokens.length >= 2) {
    return tokens.every((token) => normalizedText.includes(token))
  }
  return false
}

function computeImpactAndClarityScore(aiOutput: AiTailoringOutput): number {
  const allBullets = [
    ...aiOutput.tailoredCv.experiences.flatMap((e) => e.highlights),
    ...aiOutput.tailoredCv.projects.flatMap((p) => p.highlights),
  ].filter((b) => b.trim().length > 0)

  if (allBullets.length === 0) return 40

  let score = 50

  // Reward quantified metrics (numbers, %, $, x)
  const metricRegex = /(\d+%|\$\d+|\d+x|\d+\+|\b\d{2,}\b)/i
  const quantifiedRatio = allBullets.filter((b) => metricRegex.test(b)).length / allBullets.length
  score += Math.round(quantifiedRatio * 25)

  // Reward concise ATS-friendly bullet length (40–200 chars)
  const goodLengthRatio =
    allBullets.filter((b) => b.trim().length >= 35 && b.trim().length <= 220).length /
    allBullets.length
  score += Math.round(goodLengthRatio * 15)

  // Reward having a focused summary (120–550 chars)
  const summaryLen = aiOutput.tailoredCv.summary.trim().length
  if (summaryLen >= 100 && summaryLen <= 600) {
    score += 10
  } else if (summaryLen > 40) {
    score += 5
  }

  return Math.max(0, Math.min(100, score))
}

/**
 * Verifies AI-reported keywords deterministically against the actual tailored CV text
 * and computes a grounded, reproducible ATS score (0–100).
 */
export function computeDeterministicAtsReport(aiOutput: AiTailoringOutput): AtsReport {
  const normalizedCvText = collectTailoredCvText(aiOutput)

  const targetKeywords = deduplicateStrings([
    ...aiOutput.jobAnalysis.targetKeywords,
    ...aiOutput.atsAnalysis.matchedKeywords,
    ...aiOutput.atsAnalysis.missingKeywords.map((m) => m.keyword),
  ])

  const verifiedMatched: string[] = []
  const missingMap = new Map<
    string,
    { keyword: string; importance: 'required' | 'preferred'; suggestion: string }
  >()

  for (const m of aiOutput.atsAnalysis.missingKeywords) {
    const key = normalizeKeyword(m.keyword)
    if (key) {
      missingMap.set(key, {
        keyword: m.keyword.trim(),
        importance: m.importance,
        suggestion: m.suggestion?.trim() || '',
      })
    }
  }

  for (const kw of targetKeywords) {
    const key = normalizeKeyword(kw)
    if (keywordPresentInText(normalizedCvText, kw)) {
      verifiedMatched.push(kw)
      missingMap.delete(key)
    } else if (!missingMap.has(key)) {
      missingMap.set(key, {
        keyword: kw,
        importance: 'preferred',
        suggestion: `If you have hands-on experience with "${kw}", add it to your Master CV and regenerate.`,
      })
    }
  }

  const totalKeywords = Math.max(1, verifiedMatched.length + missingMap.size)
  const keywordMatch = Math.round((verifiedMatched.length / totalKeywords) * 100)

  const tailoredSkillsFlat = aiOutput.tailoredCv.skills.flatMap((g) => g.skills)
  const matchedSkillsCount = tailoredSkillsFlat.filter((s) => s.matched).length
  const skillsCoverage =
    tailoredSkillsFlat.length > 0
      ? Math.min(100, Math.round((matchedSkillsCount / Math.min(tailoredSkillsFlat.length, 10)) * 100))
      : keywordMatch

  const experienceAlignment = Math.max(
    0,
    Math.min(100, Math.round(aiOutput.atsAnalysis.experienceAlignmentScore)),
  )
  const impactAndClarity = computeImpactAndClarityScore(aiOutput)

  // Weighted ATS composite score
  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        keywordMatch * 0.4 +
          experienceAlignment * 0.3 +
          skillsCoverage * 0.15 +
          impactAndClarity * 0.15,
      ),
    ),
  )

  return {
    score,
    breakdown: {
      keywordMatch,
      experienceAlignment,
      skillsCoverage,
      impactAndClarity,
    },
    matchedKeywords: deduplicateStrings(verifiedMatched),
    missingKeywords: Array.from(missingMap.values()),
    recommendations: deduplicateStrings(aiOutput.atsAnalysis.recommendations),
  }
}

export function buildTailoredCvSnapshot(params: {
  masterCv: MasterCv
  aiOutput: AiTailoringOutput
  ats: AtsReport
  jobUrl?: string
  targetLanguage: 'en' | 'es'
  generatedAt: string
}): TailoredCvDocument {
  const { masterCv, aiOutput, ats, jobUrl, targetLanguage, generatedAt } = params

  return {
    schemaVersion: '1.0',
    generatedAt,
    language: targetLanguage,
    targetRole: {
      jobTitle: aiOutput.jobAnalysis.jobTitle,
      company: aiOutput.jobAnalysis.company,
      jobUrl: jobUrl || undefined,
    },
    candidate: masterCv.candidate,
    headline: aiOutput.tailoredCv.headline,
    summary: aiOutput.tailoredCv.summary,
    skills: aiOutput.tailoredCv.skills,
    experiences: aiOutput.tailoredCv.experiences,
    projects: aiOutput.tailoredCv.projects,
    education: aiOutput.tailoredCv.education,
    languages: aiOutput.tailoredCv.languages,
    ats: {
      score: ats.score,
      breakdown: ats.breakdown,
      matchedKeywords: ats.matchedKeywords,
    },
  }
}

export function resolveOutputLanguage(
  requested: 'auto' | 'en' | 'es' | undefined,
  detected: 'en' | 'es' | undefined,
  masterLanguage: 'en' | 'es',
): 'en' | 'es' {
  if (requested === 'en' || requested === 'es') return requested
  if (detected === 'en' || detected === 'es') return detected
  return masterLanguage
}
