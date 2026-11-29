import { createHash } from 'node:crypto'

export type Appearance = 'light' | 'dark'

export interface SvgRenderer {
  renderSvgSync(source: string, options: { optionsJson: string }): string
}

export interface RenderedDiagram {
  html: string
  files: Map<string, string>
}

const appearances: Appearance[] = ['light', 'dark']

export function diagramHash(source: string): string {
  return createHash('sha256').update(source).digest('hex').slice(0, 8)
}

function renderAppearance(
  renderer: SvgRenderer,
  source: string,
  appearance: Appearance
): string {
  return renderer.renderSvgSync(source, {
    optionsJson: JSON.stringify({
      version: 3,
      theme: { preset: 'editor', appearance }
    })
  })
}

function accessibilityLine(source: string, key: string): string {
  const pattern = new RegExp(`^\\s*${key}\\s*:\\s*(.*)$`, 'm')
  return source.match(pattern)?.[1].trim() ?? ''
}

export function diagramAlt(source: string, inputPath: string): string {
  const parts = ['accTitle', 'accDescr'].map((field) => {
    const text = accessibilityLine(source, field)
    if (text === '') {
      throw new Error(`${inputPath}: mermaid diagram is missing ${field}`)
    }
    return text
  })
  return parts.join('. ')
}

function escapeAttribute(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
}

export function renderDiagram(
  renderer: SvgRenderer,
  source: string,
  inputPath: string
): RenderedDiagram {
  const hash = diagramHash(source)
  const alt = escapeAttribute(diagramAlt(source, inputPath))
  const files = new Map<string, string>()
  const images = appearances.map((appearance) => {
    const name = `diagram-${hash}.${appearance}.svg`
    files.set(name, renderAppearance(renderer, source, appearance))
    return `<img class="mermaid-${appearance}" src="${name}" alt="${alt}" eleventy:ignore>`
  })
  return {
    html: `<figure class="mermaid">${images.join('')}</figure>\n`,
    files
  }
}

export class DiagramRegistry {
  private readonly byPage = new Map<string, Map<string, string>>()

  add(inputPath: string, files: Map<string, string>) {
    const page = this.byPage.get(inputPath) ?? new Map<string, string>()
    for (const [name, svg] of files) {
      page.set(name, svg)
    }
    this.byPage.set(inputPath, page)
  }

  filesFor(inputPath: string): Map<string, string> {
    return this.byPage.get(inputPath) ?? new Map()
  }

  clear() {
    this.byPage.clear()
  }
}
