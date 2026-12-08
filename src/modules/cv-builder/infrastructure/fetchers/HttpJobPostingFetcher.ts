import { JobUrlFetchError } from '../../domain/errors'
import type { FetchedJobPosting, JobSource } from '../../domain/models/cvModels'
import type { JobPostingFetcher } from '../../domain/ports'

const BLOCKED_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', 'metadata.google.internal'])

function assertSafePublicUrl(rawUrl: string): URL {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new JobUrlFetchError(`Invalid URL format: "${rawUrl}"`)
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new JobUrlFetchError('Only http:// and https:// job URLs are supported.')
  }

  const host = parsed.hostname.toLowerCase()
  if (
    BLOCKED_HOSTNAMES.has(host) ||
    host.endsWith('.local') ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /^169\.254\./.test(host)
  ) {
    throw new JobUrlFetchError('Private or local network URLs are not allowed.')
  }

  return parsed
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x27;/gi, "'")
}

function htmlToPlainText(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6]|\/tr)\s*\/?>/gi, '\n')
      .replace(/<li[^>]*>/gi, '• ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' '),
  ).trim()
}

interface JsonLdJobPosting {
  title?: string
  description?: string
  hiringOrganization?: { name?: string } | string
  jobLocation?:
    | { address?: { addressLocality?: string; addressRegion?: string; addressCountry?: string } }
    | Array<{ address?: { addressLocality?: string; addressRegion?: string; addressCountry?: string } }>
}

function extractJobPostingJsonLd(html: string): JsonLdJobPosting | null {
  const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let match: RegExpExecArray | null

  while ((match = scriptRegex.exec(html)) !== null) {
    const content = match[1]?.trim()
    if (!content) continue
    try {
      const parsed = JSON.parse(content) as unknown
      const candidates = Array.isArray(parsed)
        ? parsed
        : typeof parsed === 'object' && parsed !== null && '@graph' in parsed && Array.isArray((parsed as { '@graph': unknown[] })['@graph'])
          ? (parsed as { '@graph': unknown[] })['@graph']
          : [parsed]

      for (const item of candidates) {
        if (
          typeof item === 'object' &&
          item !== null &&
          '@type' in item &&
          String((item as { '@type': unknown })['@type']).toLowerCase().includes('jobposting')
        ) {
          return item as JsonLdJobPosting
        }
      }
    } catch {
      // ignore malformed JSON-LD block
    }
  }

  return null
}

function formatJsonLdLocation(loc: JsonLdJobPosting['jobLocation']): string | undefined {
  const first = Array.isArray(loc) ? loc[0] : loc
  const addr = first?.address
  if (!addr) return undefined
  const parts = [addr.addressLocality, addr.addressRegion, addr.addressCountry].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : undefined
}

function isAuthWallOrEmpty(text: string): boolean {
  if (text.length < 120) return true
  const lower = text.toLowerCase()
  const authSignals = [
    'sign in to view more',
    'join linkedin',
    'authwall',
    'please sign in',
    'verify you are human',
  ]
  const signalCount = authSignals.filter((s) => lower.includes(s)).length
  return signalCount >= 2 && text.length < 1500
}

export class HttpJobPostingFetcher implements JobPostingFetcher {
  async fetchFromUrl(url: string): Promise<FetchedJobPosting> {
    const parsed = assertSafePublicUrl(url)
    const isLinkedIn = parsed.hostname.toLowerCase().includes('linkedin.com')
    const source: JobSource = isLinkedIn ? 'linkedin_url' : 'job_url'

    let response: Response
    try {
      response = await fetch(parsed.toString(), {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(12_000),
        headers: {
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9,es;q=0.8',
        },
      })
    } catch (err) {
      throw new JobUrlFetchError(
        `Could not fetch job URL (${err instanceof Error ? err.message : 'network error'}). Please paste the job description manually.`,
      )
    }

    if (!response.ok) {
      throw new JobUrlFetchError(
        `Job URL returned HTTP ${response.status}. ${isLinkedIn ? 'LinkedIn often restricts automated access to job pages—' : ''}Please copy and paste the job description into Raw Job Description.`,
      )
    }

    const html = await response.text()

    // 1. Prefer structured schema.org JobPosting JSON-LD (works on public LinkedIn, Greenhouse, Lever, Ashby)
    const jsonLd = extractJobPostingJsonLd(html)
    if (jsonLd?.description) {
      const cleanDescription = htmlToPlainText(jsonLd.description)
      const company =
        typeof jsonLd.hiringOrganization === 'string'
          ? jsonLd.hiringOrganization
          : jsonLd.hiringOrganization?.name
      const location = formatJsonLdLocation(jsonLd.jobLocation)
      const header = [
        jsonLd.title ? `Job Title: ${jsonLd.title}` : '',
        company ? `Company: ${company}` : '',
        location ? `Location: ${location}` : '',
      ]
        .filter(Boolean)
        .join('\n')

      return {
        url: parsed.toString(),
        source,
        title: jsonLd.title,
        company,
        location,
        rawText: header ? `${header}\n\n${cleanDescription}` : cleanDescription,
      }
    }

    // 2. Fallback to main/article/body readable text extraction
    const mainMatch =
      html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ||
      html.match(/<article[^>]*>([\s\S]*?)<\/article>/i)?.[1] ||
      html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ||
      html

    const plainText = htmlToPlainText(mainMatch).slice(0, 20_000)

    if (isAuthWallOrEmpty(plainText)) {
      throw new JobUrlFetchError(
        'This job URL requires login or did not expose a readable job description. Please copy and paste the job description into Raw Job Description and run Generate again.',
      )
    }

    return {
      url: parsed.toString(),
      source,
      rawText: plainText,
    }
  }
}
