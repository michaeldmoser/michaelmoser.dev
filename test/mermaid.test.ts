import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { resolveColors } from '../lib/stylesheet.ts'
import { compileSiteCss } from '../src/_includes/site-css.ts'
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

describe('mermaid label text', () => {
  it('keeps label text containing merman unchanged in every rendered svg', async () => {
    const outcome = await buildScenario('mermaid-merman-label', {
      write: true
    })
    const postDir = join(outcome.outputDir ?? '', 'writing', 'engine')
    const svgs = existsSync(postDir)
      ? readdirSync(postDir).filter((name) => /^diagram-.*\.svg$/.test(name))
      : []

    expect(svgs.filter((name) => name.endsWith('.light.svg'))).toHaveLength(1)
    expect(svgs.filter((name) => name.endsWith('.dark.svg'))).toHaveLength(1)
    expect(svgs).toHaveLength(3)
    for (const name of svgs) {
      const svg = readFileSync(join(postDir, name), 'utf8')
      expect(svg, name).toMatch(/>\s*merman engine\s*</)
    }
  }, 60_000)
})

describe('mermaid natural size', () => {
  it('declares a natural px size equal to the viewBox on every light and dark svg', async () => {
    const outcome = await buildScenario('mermaid-natural-size', {
      write: true
    })
    const postDir = join(outcome.outputDir ?? '', 'writing', 'wide')
    const svgs = existsSync(postDir)
      ? readdirSync(postDir).filter((name) =>
          /^diagram-.*\.(light|dark)\.svg$/.test(name)
        )
      : []

    expect(svgs).toHaveLength(2)
    for (const name of svgs) {
      const svg = readFileSync(join(postDir, name), 'utf8')
      const root = svg.match(/<svg\b[^>]*>/)?.[0] ?? ''
      const attr = (key: string) =>
        root.match(new RegExp(`\\s${key}="([^"]*)"`))?.[1] ?? ''
      const box = attr('viewBox')
        .trim()
        .split(/[\s,]+/)
        .map(Number)

      expect(box, name).toHaveLength(4)
      expect(attr('width'), name).toMatch(/^\d+(\.\d+)?(px)?$/)
      expect(attr('height'), name).toMatch(/^\d+(\.\d+)?(px)?$/)
      expect(Number.parseFloat(attr('width')), name).toBeCloseTo(box[2], 1)
      expect(Number.parseFloat(attr('height')), name).toBeCloseTo(box[3], 1)
      expect(box[2], name).toBeGreaterThan(600)
    }
  }, 60_000)
})

describe('diagram viewer script loading', () => {
  let outcome: Awaited<ReturnType<typeof buildScenario>>

  beforeAll(async () => {
    outcome = await buildScenario('mermaid')
  }, 60_000)

  function pageHtml(url: string) {
    return outcome.results?.find((result) => result.url === url)?.content ?? ''
  }

  it.each(['/writing/flowchart/', '/writing/states/', '/writing/sequence/'])(
    'loads the deferred diagram-viewer script on the diagram post %s',
    (url) => {
      expect(pageHtml(url)).toMatch(
        /<script\b(?=[^>]*\bsrc="\/assets\/js\/diagram-viewer\.js")(?=[^>]*\bdefer\b)[^>]*>/
      )
    }
  )

  it('builds the diagram-viewer script asset', () => {
    expect(
      outcome.results?.some(
        (result) => result.url === '/assets/js/diagram-viewer.js'
      )
    ).toBe(true)
  })

  it.each(['/', '/writing/', '/writing/plain/'])(
    'does not reference the diagram-viewer script on %s',
    (url) => {
      const page = pageHtml(url)
      expect(page).not.toBe('')
      expect(page).not.toContain('diagram-viewer.js')
    }
  )
})

const COLOR_PROPERTIES =
  'fill|stroke|stop-color|flood-color|lighting-color|color|background|background-color|border-color|outline-color'
const TRANSPARENT_VALUES = new Set([
  'none',
  'transparent',
  'currentcolor',
  'inherit',
  'initial',
  'unset',
  'revert',
  'revert-layer'
])

function toHex(channels: number[]) {
  return `#${channels.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`
}

function normalizeColor(raw: string) {
  const value = raw.trim().toLowerCase()
  const hex = value.match(/^#([0-9a-f]{3,8})$/)?.[1]
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex
    const opaque = full.length === 8 && full.endsWith('ff')
    return `#${opaque ? full.slice(0, 6) : full}`
  }
  const fn = value.match(/^(rgb|hsl)a?\(([^)]*)\)$/)
  if (fn) {
    const parts = fn[2].split(/[\s,/]+/).filter(Boolean)
    const alpha = parts[3] === undefined ? 1 : parseAlpha(parts[3])
    const channels = fn[1] === 'rgb' ? rgbChannels(parts) : hslChannels(parts)
    if (channels.every(Number.isFinite) && alpha === 1) return toHex(channels)
  }
  return value.replace(/\s+/g, '')
}

function parseAlpha(part: string) {
  return part.endsWith('%') ? Number.parseFloat(part) / 100 : Number(part)
}

function rgbChannels(parts: string[]) {
  return parts
    .slice(0, 3)
    .map((part) =>
      part.endsWith('%') ? (Number.parseFloat(part) * 255) / 100 : Number(part)
    )
}

function hslChannels(parts: string[]) {
  const hue = ((Number.parseFloat(parts[0] ?? '') % 360) + 360) % 360
  const saturation = Number.parseFloat(parts[1] ?? '') / 100
  const lightness = Number.parseFloat(parts[2] ?? '') / 100
  const chroma = saturation * Math.min(lightness, 1 - lightness)
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12
    const clamped = Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return (lightness - chroma * clamped) * 255
  }
  return [channel(0), channel(8), channel(4)]
}

const COLOR_LITERAL =
  /(?<![\w&])#[0-9a-fA-F]{3,8}(?![\w-])|(?:rgb|hsl)a?\([^)]*\)/g

function colorsIn(svg: string) {
  const stripped = svg
    .replace(/url\([^)]*\)/g, ' ')
    .replace(/(?:xlink:)?href\s*=\s*"[^"]*"/g, ' ')
    .replace(/(?<![\w-])(?:id|for|class)\s*=\s*"[^"]*"/g, ' ')
  const found = new Set<string>()
  for (const literal of stripped.match(COLOR_LITERAL) ?? []) {
    found.add(normalizeColor(literal))
  }
  const named = new RegExp(
    `(?<![\\w-])(?:${COLOR_PROPERTIES})\\s*(?::\\s*([^;}"]+)|=\\s*"([^"]*)")`,
    'g'
  )
  for (const match of stripped.matchAll(named)) {
    const value = (match[1] ?? match[2] ?? '')
      .replace(COLOR_LITERAL, ' ')
      .replace(/!important/g, ' ')
    for (const word of value.match(/[a-zA-Z][\w-]*/g) ?? []) {
      const normalized = normalizeColor(word)
      if (!TRANSPARENT_VALUES.has(normalized)) found.add(normalized)
    }
  }
  return [...found]
}

describe('rendered mermaid diagram', () => {
  let postDir = ''
  let html = ''
  let css = ''

  beforeAll(async () => {
    css = await compileSiteCss()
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

  it('carries the diagram title and description on the figure while keeping its imgs and expand link', () => {
    const opening = figure().match(/<figure[^>]*>/)?.[0] ?? ''
    const attr = (name: string) =>
      opening.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
    const link =
      figure().match(/<a[^>]*class="mermaid-expand"[^>]*>/)?.[0] ?? ''

    expect(attr('data-title')).toBe('Request flow')
    expect(attr('data-description')).toBe(
      'A request goes from the client to the server and back.'
    )
    expect(srcOf(imgWithClass('mermaid-light'))).toMatch(
      /^diagram-[0-9a-f]{8}\.light\.svg$/
    )
    expect(srcOf(imgWithClass('mermaid-dark'))).toMatch(
      /^diagram-[0-9a-f]{8}\.dark\.svg$/
    )
    expect(link).toMatch(/\shref="diagram-[0-9a-f]{8}\.svg"/)
    expect(figure()).toContain('Expand diagram')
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

  it.each([
    ['mermaid-light', 'light'],
    ['mermaid-dark', 'dark']
  ] as const)(
    'draws the %s svg only in the %s diagram tokens',
    (className, os) => {
      const resolved = resolveColors(css, { os })
      const allowed = new Set(
        Object.entries(resolved)
          .filter(([name]) => name.startsWith('--color-diagram-'))
          .map(([, value]) => normalizeColor(value))
      )
      const file = srcOf(imgWithClass(className))
      const path = join(postDir, file)
      const svg = existsSync(path) && file ? readFileSync(path, 'utf8') : ''

      const used = colorsIn(svg)

      expect(allowed.size).toBeGreaterThan(0)
      expect(used.length).toBeGreaterThan(0)
      expect(used.filter((color) => !allowed.has(color))).toEqual([])
    }
  )

  it('links Expand diagram to a standalone svg holding both renders switched by prefers-color-scheme', () => {
    const link =
      figure().match(/<a[^>]*class="mermaid-expand"[^>]*>[\s\S]*?<\/a>/)?.[0] ??
      ''
    const href = link.match(/\shref="([^"]+)"/)?.[1] ?? ''
    const hash = href.match(/^diagram-([0-9a-f]{8})\.svg$/)?.[1] ?? ''
    const lightFile = srcOf(imgWithClass('mermaid-light'))
    const darkFile = srcOf(imgWithClass('mermaid-dark'))
    const read = (file: string) => {
      const path = join(postDir, file)
      return file && existsSync(path) ? readFileSync(path, 'utf8') : ''
    }
    const standalone = read(href)
    const light = colorsIn(read(lightFile))
    const dark = colorsIn(read(darkFile))
    const lightOnly = light.filter((color) => !dark.includes(color))
    const darkOnly = dark.filter((color) => !light.includes(color))
    const used = colorsIn(standalone)
    const mediaAt = standalone.search(
      /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)\s*\{/
    )
    let depth = 0
    let mediaEnd = mediaAt
    const start = mediaAt >= 0 ? mediaAt : standalone.length
    for (let i = start; i < standalone.length; i++) {
      if (standalone[i] === '{') depth++
      if (standalone[i] === '}' && --depth === 0) {
        mediaEnd = i
        break
      }
    }
    const mediaRule = mediaAt >= 0 ? standalone.slice(mediaAt, mediaEnd) : ''

    expect(link).toContain('Expand diagram')
    expect(hash).not.toBe('')
    expect(lightFile).toBe(`diagram-${hash}.light.svg`)
    expect(darkFile).toBe(`diagram-${hash}.dark.svg`)
    expect(standalone).toMatch(/^\s*(<\?xml[^>]*\?>\s*)?<svg[\s>]/)
    expect(standalone.trimEnd()).toMatch(/<\/svg>$/)
    expect(lightOnly.length).toBeGreaterThan(0)
    expect(darkOnly.length).toBeGreaterThan(0)
    for (const color of [...lightOnly, ...darkOnly]) {
      expect(used).toContain(color)
    }
    expect(mediaAt).toBeGreaterThanOrEqual(0)
    expect(mediaRule.replace(/@media[^{]*\{/, '').trim()).not.toBe('')
  })

  it.each(['light', 'dark', 'standalone'])(
    'embeds a woff2 subset of Arimo in the %s svg and draws its text in that family',
    (variant) => {
      const href = (
        figure().match(
          /<a[^>]*class="mermaid-expand"[^>]*href="([^"]+)"/
        )?.[1] ?? ''
      ).replace(/^$/, 'missing')
      const lightFile = srcOf(imgWithClass('mermaid-light'))
      const darkFile = srcOf(imgWithClass('mermaid-dark'))
      const file = { light: lightFile, dark: darkFile, standalone: href }[
        variant as 'light' | 'dark' | 'standalone'
      ]
      const path = join(postDir, file)
      const svg = file && existsSync(path) ? readFileSync(path, 'utf8') : ''

      const faces = svg.match(/@font-face\s*\{[^}]*\}/g) ?? []
      const face = faces[0] ?? ''
      const encoded =
        face.match(
          /src\s*:\s*url\(\s*["']?data:font\/woff2;base64,([A-Za-z0-9+/=]+)["']?\s*\)/
        )?.[1] ?? ''
      const bytes = Buffer.from(encoded, 'base64')
      const faceFamily = (face.match(/font-family\s*:\s*([^;}]+)/)?.[1] ?? '')
        .split(',')[0]
        .trim()
        .replace(/^["']|["']$/g, '')
      const textRules = svg.replace(/@font-face\s*\{[^}]*\}/g, ' ')
      const textFamilies = [
        ...textRules.matchAll(/font-family\s*[:=]\s*"?([^;}"]+)/g)
      ].map((match) =>
        match[1]
          .split(',')[0]
          .trim()
          .replace(/^["']|["']$/g, '')
          .replace(/^&quot;|&quot;$/g, '')
      )

      expect(svg).not.toBe('')
      expect(faces.length).toBeGreaterThan(0)
      expect(bytes.subarray(0, 4).toString('latin1')).toBe('wOF2')
      expect(bytes.length).toBeGreaterThan(0)
      expect(bytes.length).toBeLessThan(20 * 1024)
      expect(faceFamily.toLowerCase()).toBe('arimo')
      expect(textFamilies.length).toBeGreaterThan(0)
      expect(textFamilies.filter((family) => family !== faceFamily)).toEqual([])
    }
  )

  it.each([
    ['states', 'mermaid-light', 'light'],
    ['states', 'mermaid-dark', 'dark'],
    ['sequence', 'mermaid-light', 'light'],
    ['sequence', 'mermaid-dark', 'dark']
  ] as const)(
    'draws the %s post %s svg only in the %s diagram tokens',
    (post, className, os) => {
      const allowed = new Set(
        Object.entries(resolveColors(css, { os }))
          .filter(([name]) => name.startsWith('--color-diagram-'))
          .map(([, value]) => normalizeColor(value))
      )
      const dir = join(postDir, '..', post)
      const page = join(dir, 'index.html')
      const pageHtml = existsSync(page) ? readFileSync(page, 'utf8') : ''
      const tags = pageHtml.match(/<img[^>]*>/g) ?? []
      const tag = tags.find((t) => t.includes(`class="${className}"`)) ?? ''
      const file = srcOf(tag)
      const path = join(dir, file)
      const svg = existsSync(path) && file ? readFileSync(path, 'utf8') : ''

      const used = colorsIn(svg)

      expect(allowed.size).toBeGreaterThan(0)
      expect(used.length).toBeGreaterThan(0)
      expect(used.filter((color) => !allowed.has(color))).toEqual([])
    }
  )
})
