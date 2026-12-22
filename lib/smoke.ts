export type SmokeCheck = {
  url: string
  status: number
  location?: string
  contentTypes?: string[]
}

export type SmokeResult = { url: string; failures: string[] }

export type FetchFn = (url: string, init: RequestInit) => Promise<Response>

const REQUEST_TIMEOUT_MS = 10_000

const PAGE_TYPES = ['text/html']
const FEED_TYPES = [
  'application/xml',
  'application/rss+xml',
  'application/atom+xml',
  'text/xml'
]

const LEGACY_ORIGINS = [
  'https://michaelmoser.dev',
  'https://www.michaelmoser.dev'
]
const REDIRECTED_PATHS = ['/', '/about/']

export function smokeChecks(apex: string): SmokeCheck[] {
  const wwwApex = `https://www.${new URL(apex).host}`
  const redirectingOrigins = [wwwApex, ...LEGACY_ORIGINS]

  return [
    { url: `${apex}/`, status: 200, contentTypes: PAGE_TYPES },
    { url: `${apex}/about/`, status: 200, contentTypes: PAGE_TYPES },
    { url: `${apex}/writing/`, status: 200, contentTypes: PAGE_TYPES },
    { url: `${apex}/feed.xml`, status: 200, contentTypes: FEED_TYPES },
    { url: `${apex}/sitemap.xml`, status: 200, contentTypes: FEED_TYPES },
    ...redirectingOrigins.flatMap((origin) =>
      REDIRECTED_PATHS.map((path) => ({
        url: `${origin}${path}`,
        status: 301,
        location: `${apex}${path}`
      }))
    ),
    { url: `${apex}/does-not-exist/`, status: 404 }
  ]
}

export function checkResponse(check: SmokeCheck, response: Response): string[] {
  const failures: string[] = []
  if (response.status !== check.status) {
    failures.push(`expected status ${check.status}, got ${response.status}`)
  }
  if (check.location !== undefined) {
    const location = response.headers.get('location')
    if (location !== check.location) {
      failures.push(
        `expected location ${check.location}, got ${location ?? 'none'}`
      )
    }
  }
  if (check.contentTypes !== undefined) {
    const contentType = response.headers.get('content-type') ?? ''
    const mediaType = contentType.split(';')[0].trim().toLowerCase()
    if (!check.contentTypes.includes(mediaType)) {
      failures.push(
        `expected content-type ${check.contentTypes.join(' or ')}, got ${contentType || 'none'}`
      )
    }
  }
  if (response.headers.has('set-cookie')) {
    failures.push('unexpected set-cookie header')
  }
  return failures
}

export async function runSmoke(
  checks: SmokeCheck[],
  fetchFn: FetchFn
): Promise<SmokeResult[]> {
  const results: SmokeResult[] = []
  for (const check of checks) {
    try {
      const response = await fetchFn(check.url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      })
      results.push({ url: check.url, failures: checkResponse(check, response) })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      results.push({ url: check.url, failures: [`request failed: ${message}`] })
    }
  }
  return results
}
