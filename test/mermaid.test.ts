import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { buildScenario } from './scenario.ts'

function failureText(error: Error | undefined) {
  const parts: string[] = []
  let current: unknown = error
  while (current instanceof Error) {
    parts.push(current.message)
    current =
      (current as Error & { originalError?: unknown }).originalError ??
      current.cause
  }
  return parts.join('\n')
}

describe('mermaid accessibility failures', () => {
  it.each([
    ['mermaid-missing-acctitle', 'untitled-post/index.md', 'accTitle'],
    ['mermaid-missing-accdescr', 'undescribed-post/index.md', 'accDescr']
  ])(
    'fails the build naming the post and the field when %s',
    async (scenario, post, field) => {
      const outcome = await buildScenario(scenario)

      expect(outcome.error).toBeDefined()
      const text = failureText(outcome.error)
      expect(text).toContain(post)
      expect(text).toContain(field)
    },
    60_000
  )
})

describe('mermaid syntax failures', () => {
  it('fails the build naming the post when the diagram does not parse', async () => {
    const outcome = await buildScenario('mermaid-invalid')

    expect(outcome.error).toBeDefined()
    expect(failureText(outcome.error)).toContain(
      'garbled-diagram-post/index.md'
    )
  }, 60_000)
})

describe('rendered mermaid diagram', () => {
  let postDir = ''
  let html = ''

  beforeAll(async () => {
    const outcome = await buildScenario('mermaid', { write: true })
    postDir = join(outcome.outputDir ?? '', 'writing', 'flowchart')
    const page = join(postDir, 'index.html')
    html = existsSync(page) ? readFileSync(page, 'utf8') : ''
  }, 60_000)

  function figure() {
    return (
      html.match(/<figure[^>]*class="mermaid"[^>]*>[\s\S]*?<\/figure>/)?.[0] ??
      ''
    )
  }

  function imgWithClass(className: string) {
    const tags = figure().match(/<img[^>]*>/g) ?? []
    return tags.find((tag) => tag.includes(`class="${className}"`)) ?? ''
  }

  function srcOf(tag: string) {
    return tag.match(/\ssrc="([^"]+)"/)?.[1] ?? ''
  }

  it('shows a figure with a light and a dark svg img and no mermaid source or script', () => {
    const light = srcOf(imgWithClass('mermaid-light'))
    const dark = srcOf(imgWithClass('mermaid-dark'))

    expect(light).toMatch(/^diagram-[0-9a-f]{8}\.light\.svg$/)
    expect(dark).toMatch(/^diagram-[0-9a-f]{8}\.dark\.svg$/)
    for (const file of [light, dark]) {
      const path = join(postDir, file)
      expect(existsSync(path)).toBe(true)
      expect(readFileSync(path, 'utf8')).toContain('<svg')
    }
    expect(html).not.toContain('flowchart LR')
    expect(html).not.toContain('accTitle')
    expect(html).not.toContain('Client --> Server')
    expect(html).not.toMatch(/<pre[\s>]/)
    expect(html).not.toMatch(/<script[^>]*mermaid/i)
    expect(html).not.toMatch(/mermaid(\.min)?\.js/i)
  })

  it.each(['mermaid-light', 'mermaid-dark'])(
    'gives the %s img the accTitle then the accDescr as its alt text',
    (className) => {
      const alt = imgWithClass(className).match(/\salt="([^"]*)"/)?.[1]

      expect(alt).toBe(
        'Request flow. A request goes from the client to the server and back.'
      )
    }
  )
})
