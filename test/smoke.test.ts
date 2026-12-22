import { describe, expect, it } from 'vitest'
import { runSmoke, smokeChecks } from '../lib/smoke.ts'

const apex = 'https://michaelmoser.engineer'

const html = 'text/html; charset=utf-8'
const xml = 'application/xml'

const page = (contentType: string) => () =>
  new Response('body', {
    status: 200,
    headers: { 'content-type': contentType }
  })

const redirect = (location: string) => () =>
  new Response(null, { status: 301, headers: { location } })

const missing = () =>
  new Response('not found', { status: 404, headers: { 'content-type': html } })

const healthySite = (): Record<string, () => Response> => {
  const site: Record<string, () => Response> = {
    [`${apex}/`]: page(html),
    [`${apex}/about/`]: page(html),
    [`${apex}/writing/`]: page(html),
    [`${apex}/feed.xml`]: page(xml),
    [`${apex}/sitemap.xml`]: page(xml),
    [`${apex}/does-not-exist/`]: missing
  }
  for (const host of [
    'https://www.michaelmoser.engineer',
    'https://michaelmoser.dev',
    'https://www.michaelmoser.dev'
  ]) {
    for (const path of ['/', '/about/']) {
      site[`${host}${path}`] = redirect(`${apex}${path}`)
    }
  }
  return site
}

const fakeFetch = (site: Record<string, () => Response>) => {
  const calls: { url: string; init: RequestInit }[] = []
  const fetchFn = async (url: string, init: RequestInit) => {
    calls.push({ url, init })
    const respond = site[url]
    if (!respond) throw new Error(`unexpected request to ${url}`)
    return respond()
  }
  return { fetchFn, calls }
}

describe('smoke check', () => {
  it('passes every check when the live site is healthy', async () => {
    const { fetchFn, calls } = fakeFetch(healthySite())

    const results = await runSmoke(smokeChecks(apex), fetchFn)

    expect(results).toHaveLength(12)
    expect(results.flatMap((result) => result.failures)).toEqual([])
    expect(results.map((result) => result.url).sort()).toEqual(
      Object.keys(healthySite()).sort()
    )
    expect(calls).toHaveLength(12)
    for (const { init } of calls) {
      expect(init.redirect).toBe('manual')
      expect(init.signal).toBeInstanceOf(AbortSignal)
    }
  })

  it.each([
    { url: `${apex}/about/`, status: 500, expected: 200 },
    { url: `${apex}/does-not-exist/`, status: 200, expected: 404 }
  ])(
    'fails only the url that returns the wrong status $url returning $status',
    async ({ url, status, expected }) => {
      const site = healthySite()
      site[url] = () =>
        new Response('body', {
          status,
          headers: { 'content-type': html }
        })
      const { fetchFn } = fakeFetch(site)

      const results = await runSmoke(smokeChecks(apex), fetchFn)

      const failing = results.filter((result) => result.failures.length > 0)
      expect(failing.map((result) => result.url)).toEqual([url])
      const message = failing[0].failures.join('\n')
      expect(message).toContain(String(expected))
      expect(message).toContain(String(status))
    }
  )

  it('fails a redirect whose location is not the apex with the same path', async () => {
    const url = 'https://michaelmoser.dev/about/'
    const site = healthySite()
    site[url] = redirect(`${apex}/`)
    const { fetchFn } = fakeFetch(site)

    const results = await runSmoke(smokeChecks(apex), fetchFn)

    const failing = results.filter((result) => result.failures.length > 0)
    expect(failing.map((result) => result.url)).toEqual([url])
    expect(failing[0].failures.join('\n')).toContain(`${apex}/about/`)
  })

  it('fails a redirect that answers 302 instead of 301', async () => {
    const url = 'https://www.michaelmoser.dev/about/'
    const site = healthySite()
    site[url] = () =>
      new Response(null, {
        status: 302,
        headers: { location: `${apex}/about/` }
      })
    const { fetchFn } = fakeFetch(site)

    const results = await runSmoke(smokeChecks(apex), fetchFn)

    const failing = results.filter((result) => result.failures.length > 0)
    expect(failing.map((result) => result.url)).toEqual([url])
    const message = failing[0].failures.join('\n')
    expect(message).toContain('301')
    expect(message).toContain('302')
  })

  it('fails a feed served with the wrong content type naming it', async () => {
    const url = `${apex}/feed.xml`
    const site = healthySite()
    site[url] = page('text/html; charset=utf-8')
    const { fetchFn } = fakeFetch(site)

    const results = await runSmoke(smokeChecks(apex), fetchFn)

    const failing = results.filter((result) => result.failures.length > 0)
    expect(failing.map((result) => result.url)).toEqual([url])
    expect(failing[0].failures.join('\n')).toContain('text/html')
  })

  it.each([
    'application/xml',
    'application/rss+xml',
    'application/atom+xml',
    'text/xml',
    'application/xml; charset=utf-8',
    'application/rss+xml; charset=utf-8',
    'application/atom+xml; charset=utf-8',
    'text/xml; charset=utf-8'
  ])('accepts %s for the feed and the sitemap', async (contentType) => {
    const site = healthySite()
    site[`${apex}/feed.xml`] = page(contentType)
    site[`${apex}/sitemap.xml`] = page(contentType)
    const { fetchFn } = fakeFetch(site)

    const results = await runSmoke(smokeChecks(apex), fetchFn)

    expect(results.flatMap((result) => result.failures)).toEqual([])
  })

  it.each([
    {
      kind: 'a 200 page',
      url: `${apex}/writing/`,
      response: () =>
        new Response('body', {
          status: 200,
          headers: { 'content-type': html, 'set-cookie': 'session=abc' }
        })
    },
    {
      kind: 'a 301 redirect',
      url: 'https://michaelmoser.dev/',
      response: () =>
        new Response(null, {
          status: 301,
          headers: { location: `${apex}/`, 'set-cookie': 'session=abc' }
        })
    },
    {
      kind: 'the 404',
      url: `${apex}/does-not-exist/`,
      response: () =>
        new Response('not found', {
          status: 404,
          headers: { 'content-type': html, 'set-cookie': 'session=abc' }
        })
    }
  ])('fails $kind that sets a cookie', async ({ url, response }) => {
    const site = healthySite()
    site[url] = response
    const { fetchFn } = fakeFetch(site)

    const results = await runSmoke(smokeChecks(apex), fetchFn)

    const failing = results.filter((result) => result.failures.length > 0)
    expect(failing.map((result) => result.url)).toEqual([url])
    expect(failing[0].failures.join('\n').toLowerCase()).toContain('set-cookie')
  })

  it.each([
    {
      kind: 'a network error',
      error: () => new TypeError('fetch failed'),
      message: 'fetch failed'
    },
    {
      kind: 'a timeout',
      error: () =>
        new DOMException(
          'The operation was aborted due to timeout',
          'TimeoutError'
        ),
      message: 'The operation was aborted due to timeout'
    }
  ])(
    'reports a request that throws $kind and still runs every other check',
    async ({ error, message }) => {
      const url = `${apex}/feed.xml`
      const checks = smokeChecks(apex)
      expect(checks.findIndex((check) => check.url === url)).toBeGreaterThan(0)
      expect(checks.findIndex((check) => check.url === url)).toBeLessThan(
        checks.length - 1
      )
      const { fetchFn: healthyFetch } = fakeFetch(healthySite())
      const fetchFn = async (target: string, init: RequestInit) => {
        if (target === url) throw error()
        return healthyFetch(target, init)
      }

      const results = await runSmoke(checks, fetchFn)

      expect(results).toHaveLength(12)
      const failing = results.filter((result) => result.failures.length > 0)
      expect(failing.map((result) => result.url)).toEqual([url])
      expect(failing[0].failures.join('\n')).toContain(message)
    }
  )
})
