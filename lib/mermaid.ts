import { createHash } from 'node:crypto'
import { resolveColors } from './stylesheet.ts'

export type Appearance = 'light' | 'dark'

export interface SvgRenderer {
  renderSvgSync(source: string, options: { optionsJson: string }): string
}

export interface RenderedDiagram {
  html: string
  files: Map<string, string>
}

export type ThemeVariables = Record<string, string | boolean>

export type DiagramThemes = Record<Appearance, ThemeVariables>

const appearances: Appearance[] = ['light', 'dark']

const diagramFontFamily = 'Arimo, Arial, sans-serif'

export function diagramHash(source: string): string {
  return createHash('sha256').update(source).digest('hex').slice(0, 8)
}

export function diagramThemeVariables(
  css: string,
  appearance: Appearance
): ThemeVariables {
  const colors = resolveColors(css, { os: appearance })
  const token = (name: string) => colors[`--color-diagram-${name}`]
  const surface = token('surface')
  const nodeFill = token('node-fill')
  const nodeBorder = token('node-border')
  const text = token('text')
  const clusterFill = token('cluster-fill')
  const clusterBorder = token('cluster-border')
  return {
    background: surface,
    primaryColor: nodeFill,
    primaryBorderColor: nodeBorder,
    primaryTextColor: text,
    secondaryColor: nodeFill,
    secondaryBorderColor: nodeBorder,
    secondaryTextColor: text,
    tertiaryColor: clusterFill,
    tertiaryBorderColor: clusterBorder,
    tertiaryTextColor: text,
    lineColor: token('line'),
    arrowheadColor: token('line'),
    textColor: text,
    titleColor: text,
    nodeTextColor: text,
    mainBkg: nodeFill,
    secondBkg: nodeFill,
    nodeBkg: nodeFill,
    nodeBorder,
    border1: nodeBorder,
    border2: nodeBorder,
    clusterBkg: clusterFill,
    clusterBorder,
    edgeLabelBackground: surface,
    labelBackground: surface,
    altBackground: clusterFill,
    noteBkgColor: nodeFill,
    noteBorderColor: nodeBorder,
    noteTextColor: text,
    errorBkgColor: nodeFill,
    errorTextColor: text,
    filterColor: nodeBorder,
    actorBkg: nodeFill,
    actorBorder: nodeBorder,
    actorTextColor: text,
    actorLineColor: nodeBorder,
    signalColor: text,
    signalTextColor: text,
    labelBoxBkgColor: nodeFill,
    labelBoxBorderColor: nodeBorder,
    labelTextColor: text,
    loopTextColor: text,
    activationBkgColor: nodeFill,
    activationBorderColor: nodeBorder,
    sequenceNumberColor: text,
    stateBkg: nodeFill,
    stateLabelColor: text,
    labelColor: text,
    compositeBackground: surface,
    compositeTitleBackground: nodeFill,
    compositeBorder: nodeBorder,
    transitionColor: token('line'),
    transitionLabelColor: text,
    specialStateColor: token('line'),
    innerEndBackground: surface,
    dropShadow: 'none',
    useGradient: false,
    fontFamily: diagramFontFamily
  }
}

function renderAppearance(
  renderer: SvgRenderer,
  source: string,
  themeVariables: ThemeVariables
): string {
  const init = {
    theme: 'base',
    themeVariables,
    flowchart: { htmlLabels: false }
  }
  const directive = `%%{init: ${JSON.stringify(init)}}%%`
  const svg = renderer.renderSvgSync(`${directive}\n${source}`, {
    optionsJson: JSON.stringify({ version: 3, svg: { pipeline: 'static' } })
  })
  return withNaturalSize(mapRendererColors(svg, themeVariables))
}

function withNaturalSize(svg: string): string {
  const { width, height } = viewBoxSize(svg)
  return svg.replace(/<svg\b[^>]*>/, (root) => {
    const bare = root.replace(/\s(?:width|height)="[^"]*"/g, '')
    return bare.replace('<svg', `<svg width="${width}" height="${height}"`)
  })
}

const fontFamilyDeclaration = /(--mermaid-font-family:)[^;}]*/g

export function diagramText(svg: string): string {
  const withoutStyles = svg.replace(/<style[\s\S]*?<\/style>/g, '')
  const nodes = withoutStyles.match(/>[^<>]+(?=<)/g) ?? []
  return nodes
    .map((node) => node.slice(1))
    .join('')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
}

export function embedFont(svg: string, woff2: Uint8Array): string {
  const face =
    '@font-face{font-family:Arimo;' +
    `src:url(data:font/woff2;base64,${Buffer.from(woff2).toString('base64')}) ` +
    'format("woff2")}'
  return svg
    .replace(fontFamilyDeclaration, `$1${diagramFontFamily}`)
    .replace('<style>', `<style>${face}`)
}

function hexLiteral(...digits: string[]): RegExp {
  return new RegExp(`(?<![\\w&])#(?:${digits.join('|')})(?![\\w-])`, 'gi')
}

function mapRendererColors(svg: string, vars: ThemeVariables): string {
  const surface = String(vars.background)
  const fill = String(vars.mainBkg)
  const border = String(vars.nodeBorder)
  const text = String(vars.textColor)
  const line = String(vars.lineColor)
  const cluster = String(vars.clusterBkg)
  return svg
    .replace(/(\.labelBkg\{background-color:)rgba\([^)]*\)/g, `$1${surface}`)
    .replace(hexLiteral('000000', '000', '999999', '999'), line)
    .replace(hexLiteral('ffffff', 'fff'), surface)
    .replace(hexLiteral('eaeaea', 'edf2ae'), fill)
    .replace(hexLiteral('666666', '666'), border)
    .replace(hexLiteral('e0e0e0'), cluster)
    .replace(hexLiteral('9c9985', '595237'), text)
    .replace(/(?<![\w-])(?:rgba?|hsla?)\([^)]*\)/g, border)
    .replace(/(stroke|fill)="black"/g, `$1="${line}"`)
    .replace(/color:red/g, `color:${text}`)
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

function scopeIds(svg: string, appearance: Appearance): string {
  return svg.replace(
    /(#|\bid="|\baria-(?:describedby|labelledby)=")merman/g,
    `$1merman-${appearance}`
  )
}

function viewBoxSize(svg: string): { width: string; height: string } {
  const box = svg.match(/<svg[^>]*\sviewBox="([^"]+)"/)?.[1] ?? '0 0 0 0'
  const [, , width, height] = box.split(/\s+/)
  return { width, height }
}

export function standaloneDiagram(light: string, dark: string): string {
  const { width, height } = viewBoxSize(light)
  const embedded = (appearance: Appearance, svg: string) =>
    `<g class="mermaid-${appearance}">${scopeIds(svg, appearance).trim()}</g>`
  const style =
    '.mermaid-dark{display:none}' +
    '@media (prefers-color-scheme: dark){' +
    '.mermaid-light{display:none}.mermaid-dark{display:inline}}'
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" ` +
    `xmlns:xlink="http://www.w3.org/1999/xlink" ` +
    `viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">` +
    `<style>${style}</style>${embedded('light', light)}` +
    `${embedded('dark', dark)}</svg>\n`
  )
}

export function renderDiagram(
  renderer: SvgRenderer,
  source: string,
  inputPath: string,
  themes: DiagramThemes
): RenderedDiagram {
  const hash = diagramHash(source)
  const alt = escapeAttribute(diagramAlt(source, inputPath))
  const files = new Map<string, string>()
  const images = appearances.map((appearance) => {
    const name = `diagram-${hash}.${appearance}.svg`
    files.set(name, renderAppearance(renderer, source, themes[appearance]))
    return `<img class="mermaid-${appearance}" src="${name}" alt="${alt}" eleventy:ignore>`
  })
  const standalone = `diagram-${hash}.svg`
  files.set(
    standalone,
    standaloneDiagram(
      files.get(`diagram-${hash}.light.svg`) ?? '',
      files.get(`diagram-${hash}.dark.svg`) ?? ''
    )
  )
  const expand = `<a class="mermaid-expand" href="${standalone}">Expand diagram</a>`
  const title = escapeAttribute(accessibilityLine(source, 'accTitle'))
  const description = escapeAttribute(accessibilityLine(source, 'accDescr'))
  const figure = `<figure class="mermaid" data-title="${title}" data-description="${description}">`
  return {
    html: `${figure}${images.join('')}${expand}</figure>\n`,
    files
  }
}

export function hasDiagrams(html: string): boolean {
  return /<figure class="mermaid"/.test(html)
}

export function feedDiagrams(html: string): string {
  return html.replace(
    /<figure class="mermaid"[^>]*>([\s\S]*?)<\/figure>/g,
    (figure, inner: string) => {
      const alt = inner.match(/\salt="([^"]*)"/)?.[1]
      const href = inner.match(
        /<a[^>]*class="mermaid-expand"[^>]*\shref="([^"]+)"/
      )?.[1]
      return alt === undefined || href === undefined
        ? figure
        : `<img src="${href}" alt="${alt}">`
    }
  )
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

  allFiles(): Map<string, string>[] {
    return [...this.byPage.values()]
  }

  clear() {
    this.byPage.clear()
  }
}
