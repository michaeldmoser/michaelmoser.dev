import postcss from 'postcss'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../lib/contrast.ts'
import {
  declaredTokens,
  findRawValues,
  resolveColors
} from '../lib/stylesheet.ts'
import { compileSiteCss } from '../src/_includes/site-css.ts'

const css = await compileSiteCss()

const rawValuePattern =
  /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|hwb)\(|(?:^|[\s(,])-?\d*\.?\d+(?:px|rem|em|ch|vw|vh|ex|pt)\b/i

function insideAtRule(node: postcss.Node, name: string) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.type === 'atrule' && (parent as postcss.AtRule).name === name) {
      return true
    }
  }
  return false
}

function insideLayer(node: postcss.Node, layer: string) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (
      parent.type === 'atrule' &&
      (parent as postcss.AtRule).name === 'layer' &&
      (parent as postcss.AtRule).params.trim() === layer
    ) {
      return true
    }
  }
  return false
}

describe('site css tokens', () => {
  it('has no raw color, size, or measure values outside the token blocks', () => {
    expect(findRawValues(css)).toEqual([])
  })

  it('declares custom property tokens only inside the tokens layer', () => {
    const outside: string[] = []
    postcss.parse(css).walkDecls((decl) => {
      if (!decl.prop.startsWith('--') || decl.prop.startsWith('--tw-')) return
      if (insideAtRule(decl, 'property')) return
      if (!insideLayer(decl, 'tokens')) outside.push(decl.prop)
    })
    expect(outside).toEqual([])
  })

  it('writes raw color, size and measure values only inside the tokens layer', () => {
    const outside: string[] = []
    postcss.parse(css).walkDecls((decl) => {
      if (decl.prop.startsWith('--')) return
      if (insideAtRule(decl, 'property')) return
      if (insideLayer(decl, 'tokens')) return
      if (rawValuePattern.test(decl.value)) {
        outside.push(`${decl.prop}: ${decl.value}`)
      }
    })
    expect(outside).toEqual([])
  })

  it('declares the required color tokens', () => {
    expect(declaredTokens(css)).toEqual(
      expect.arrayContaining([
        '--color-text',
        '--color-surface',
        '--color-link',
        '--color-accent',
        '--color-focus',
        '--color-border'
      ])
    )
  })

  it('declares font size, spacing, and measure tokens', () => {
    const tokens = declaredTokens(css)
    expect(tokens.some((name) => name.startsWith('--font-size-'))).toBe(true)
    expect(tokens.some((name) => name.startsWith('--space-'))).toBe(true)
    expect(tokens).toContain('--measure')
  })
})

describe('site css theme selection', () => {
  it('applies the dark palette when the OS is dark and no theme is chosen', () => {
    expect(resolveColors(css, { os: 'dark' })).toEqual(
      resolveColors(css, { os: 'light', theme: 'dark' })
    )
  })

  it('applies the light palette when the OS is light and no theme is chosen', () => {
    expect(resolveColors(css, { os: 'light' })).toEqual(
      resolveColors(css, { os: 'dark', theme: 'light' })
    )
  })

  it('gives the light and dark palettes different backgrounds', () => {
    const light = resolveColors(css, { os: 'light' })
    const dark = resolveColors(css, { os: 'dark' })
    expect(light['--color-surface']).toBeDefined()
    expect(dark['--color-surface']).toBeDefined()
    expect(light['--color-surface']).not.toBe(dark['--color-surface'])
  })

  const lightValues = {
    '--color-text': '#4c4f69',
    '--color-surface': '#eff1f5',
    '--color-link': '#0b59f4',
    '--color-accent': '#8534ef',
    '--color-focus': '#b44201',
    '--color-border': '#7c7f93'
  }
  const darkValues = {
    '--color-text': '#cdd6f4',
    '--color-surface': '#1e1e2e',
    '--color-link': '#89b4fa',
    '--color-accent': '#cba6f7',
    '--color-focus': '#fab387',
    '--color-border': '#6c7086'
  }

  it.each([
    ['light OS', { os: 'light' }, lightValues],
    ['dark OS', { os: 'dark' }, darkValues],
    ['chosen light theme', { os: 'dark', theme: 'light' }, lightValues],
    ['chosen dark theme', { os: 'light', theme: 'dark' }, darkValues]
  ] as const)(
    'holds the exact semantic token values for %s',
    (_l, palette, values) => {
      expect(resolveColors(css, palette)).toMatchObject(values)
    }
  )
})

type Palette = {
  os: 'light' | 'dark'
  theme?: 'light' | 'dark'
}

const screenPalettes: [string, Palette][] = [
  ['light OS', { os: 'light' }],
  ['dark OS', { os: 'dark' }],
  ['chosen light theme', { os: 'dark', theme: 'light' }],
  ['chosen dark theme', { os: 'light', theme: 'dark' }]
]

const printPalettes: [string, Palette][] = [
  ['light OS and no theme', { os: 'light' }],
  ['light OS and light theme', { os: 'light', theme: 'light' }],
  ['light OS and dark theme', { os: 'light', theme: 'dark' }],
  ['dark OS and no theme', { os: 'dark' }],
  ['dark OS and light theme', { os: 'dark', theme: 'light' }],
  ['dark OS and dark theme', { os: 'dark', theme: 'dark' }]
]

const tokenKinds = [
  'keyword',
  'string',
  'comment',
  'number',
  'function',
  'punctuation'
]

function resolveVar(value: string, colors: Record<string, string>) {
  const match = /^var\(\s*(--[\w-]+)\s*(?:,[^)]*)?\)$/.exec(value.trim())
  if (match) return colors[match[1]]
  return value.trim()
}

function declaredValues(
  selectorTest: (selector: string) => boolean,
  props: string[]
) {
  const values: string[] = []
  postcss.parse(css).walkRules((rule) => {
    if (!rule.selectors.some(selectorTest)) return
    rule.walkDecls((decl) => {
      if (props.includes(decl.prop)) values.push(decl.value)
    })
  })
  return values
}

describe('site css code highlighting contrast', () => {
  it.each(screenPalettes)(
    'every Prism token color meets AA contrast against the code block background for %s',
    (_label, palette) => {
      const colors = resolveColors(css, palette)
      const backgrounds = declaredValues(
        (selector) =>
          /(^|[\s>+~])pre\b/.test(selector) && !/\.token/.test(selector),
        ['background', 'background-color']
      )
      expect(backgrounds.length).toBeGreaterThan(0)
      const background = resolveVar(backgrounds[backgrounds.length - 1], colors)
      expect(background).toMatch(/^#[0-9a-f]{6}$/i)

      for (const kind of tokenKinds) {
        const pattern = new RegExp(`\\.token\\.${kind}(?![\\w-])`)
        const values = declaredValues(
          (selector) => pattern.test(selector),
          ['color']
        )
        expect(values.length, `${kind} has a color rule`).toBeGreaterThan(0)
        for (const value of values) {
          const color = resolveVar(value, colors)
          expect(color, `${kind} color resolves`).toMatch(/^#[0-9a-f]{6}$/i)
          expect(
            contrastRatio(color, background),
            `${kind} against code background`
          ).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  )
})

describe('site css code block overflow', () => {
  it('scrolls post pre blocks horizontally instead of widening the page', () => {
    const values = declaredValues(
      (selector) => /\.prose/.test(selector) && /\bpre$/.test(selector.trim()),
      ['overflow-x']
    )
    expect(values.length).toBeGreaterThan(0)
    expect(values[values.length - 1].trim()).toBe('auto')
  })
})

describe('site css neighbour title overflow', () => {
  const titleRule = (selector: string) =>
    /post-neighbours/.test(selector) && /\bstrong$/.test(selector.trim())
  const lastValue = (
    selectorTest: (selector: string) => boolean,
    prop: string
  ) => {
    const values = declaredValues(selectorTest, [prop])
    expect(values.length, `${prop} is declared`).toBeGreaterThan(0)
    return values[values.length - 1].trim()
  }

  it('cuts a long neighbour title to one ellipsized line', () => {
    expect(lastValue(titleRule, 'overflow')).toBe('hidden')
    expect(lastValue(titleRule, 'text-overflow')).toBe('ellipsis')
    expect(lastValue(titleRule, 'white-space')).toBe('nowrap')
  })

  it.each(['older', 'newer'])(
    'lets the %s neighbour item shrink below its content width',
    (side) => {
      const item = new RegExp(`\\.post-neighbours-${side}(?![\\w-])\\s*$`)

      expect(lastValue((selector) => item.test(selector), 'min-width')).toMatch(
        /^0(px)?$/
      )
    }
  )
})

type DiagramFilterRule = {
  selector: string
  filter: string
  darkMedia: boolean
}

function normalizeSelector(selector: string) {
  return selector.replace(/["']/g, '').replace(/\s+/g, ' ').trim()
}

function resolveFilter(value: string) {
  const match = /^var\(\s*(--[\w-]+)\s*(?:,[^)]*)?\)$/.exec(value.trim())
  if (!match) return value.trim()
  let resolved = ''
  postcss.parse(css).walkDecls(match[1], (decl) => {
    resolved = decl.value
  })
  return resolved
}

function inverseFilterRules() {
  const found: DiagramFilterRule[] = []
  postcss.parse(css).walkRules((rule) => {
    rule.walkDecls('filter', (decl) => {
      if (decl.parent !== rule) return
      const filter = resolveFilter(decl.value)
      if (!/invert\(/.test(filter)) return
      let darkMedia = false
      let parent: postcss.Node | undefined = rule.parent
      for (; parent; parent = parent.parent) {
        if (
          parent.type === 'atrule' &&
          (parent as postcss.AtRule).name === 'media' &&
          /prefers-color-scheme:\s*dark/.test((parent as postcss.AtRule).params)
        ) {
          darkMedia = true
        }
      }
      for (const selector of rule.selectors) {
        found.push({ selector: normalizeSelector(selector), filter, darkMedia })
      }
    })
  })
  return found
}

const diagramTarget = '.diagram:not(.no-invert)'
const chosenDark = ':root[data-theme=dark]'
const osDark = ':root:not([data-theme=light])'

describe('site css diagram dark mode filter', () => {
  it('inverts and hue-rotates diagrams when the chosen theme is dark', () => {
    const rules = inverseFilterRules().filter(
      (rule) =>
        rule.selector.includes(chosenDark) &&
        rule.selector.endsWith(diagramTarget)
    )
    expect(rules.length).toBeGreaterThan(0)
    for (const rule of rules) {
      expect(rule.filter).toMatch(/invert\(/)
      expect(rule.filter).toMatch(/hue-rotate\(/)
    }
  })

  it('inverts and hue-rotates diagrams when the OS is dark and no theme is chosen', () => {
    const rules = inverseFilterRules().filter(
      (rule) =>
        rule.darkMedia &&
        rule.selector.includes(osDark) &&
        rule.selector.endsWith(diagramTarget)
    )
    expect(rules.length).toBeGreaterThan(0)
    for (const rule of rules) {
      expect(rule.filter).toMatch(/invert\(/)
      expect(rule.filter).toMatch(/hue-rotate\(/)
    }
  })

  it('applies the filter only to non-opt-out diagrams in dark contexts', () => {
    const rules = inverseFilterRules()
    expect(rules.length).toBeGreaterThan(0)
    for (const rule of rules) {
      expect(rule.selector, 'targets only diagrams').toMatch(
        /\.diagram:not\(\.no-invert\)$/
      )
      const dark =
        rule.selector.includes(chosenDark) ||
        (rule.darkMedia && rule.selector.includes(osDark))
      expect(dark, `${rule.selector} is a dark context`).toBe(true)
    }
  })
})

type ColorContext = {
  theme: 'dark' | 'light' | null
  os: 'dark' | 'light'
}

function appliesIn(selector: string, context: ColorContext) {
  const conditions = [
    ...selector.matchAll(
      /:root(\[data-theme=(\w+)\]|:not\(\[data-theme(?:=(\w+))?\]\))?/g
    )
  ]
  return conditions.every((match) => {
    if (!match[1]) return true
    if (match[2]) return context.theme === match[2]
    if (match[3]) return context.theme !== match[3]
    return context.theme === null
  })
}

function specificity(selector: string) {
  const withoutAttributes = selector.replace(/\[[^\]]*\]/g, '')
  const attributes = (selector.match(/\[[^\]]*\]/g) ?? []).length
  const classes = (withoutAttributes.match(/\.[\w-]+/g) ?? []).length
  const pseudos = (withoutAttributes.match(/:(?!not\()[\w-]+/g) ?? []).length
  return attributes + classes + pseudos
}

function displayedImage(image: string, context: ColorContext) {
  const matches: { specificity: number; order: number; value: string }[] = []
  let order = 0
  postcss.parse(css).walkRules((rule) => {
    const mediaQueries: string[] = []
    for (
      let parent: postcss.Node | undefined = rule.parent;
      parent;
      parent = parent.parent
    ) {
      if (
        parent.type === 'atrule' &&
        (parent as postcss.AtRule).name === 'media'
      ) {
        mediaQueries.push((parent as postcss.AtRule).params)
      }
    }
    const mediaApplies = mediaQueries.every((query) => {
      const scheme = /prefers-color-scheme:\s*(dark|light)/.exec(query)
      return !scheme || scheme[1] === context.os
    })
    rule.walkDecls('display', (decl) => {
      if (decl.parent !== rule) return
      for (const raw of rule.selectors) {
        const selector = normalizeSelector(raw)
        order += 1
        if (!mediaApplies) continue
        if (!new RegExp(`\\.${image}(?![\\w-])\\s*$`).test(selector)) continue
        if (!appliesIn(selector, context)) continue
        matches.push({
          specificity: specificity(selector),
          order,
          value: decl.value.replace(/\s*!important/, '').trim()
        })
      }
    })
  })
  matches.sort((a, b) => a.specificity - b.specificity || a.order - b.order)
  const winner = matches[matches.length - 1]
  return winner ? winner.value !== 'none' : true
}

const colorContexts: [string, ColorContext, 'dark' | 'light'][] = [
  ['dark chosen on a light OS', { theme: 'dark', os: 'light' }, 'dark'],
  ['light chosen on a dark OS', { theme: 'light', os: 'dark' }, 'light'],
  ['no choice on a dark OS', { theme: null, os: 'dark' }, 'dark'],
  ['no choice on a light OS', { theme: null, os: 'light' }, 'light']
]

describe('site css mermaid image switching', () => {
  it.each(colorContexts)(
    'shows only the matching diagram image for %s',
    (_label, context, expected) => {
      const other = expected === 'dark' ? 'light' : 'dark'
      expect(displayedImage(`mermaid-${expected}`, context)).toBe(true)
      expect(displayedImage(`mermaid-${other}`, context)).toBe(false)
    }
  )
})

const layerOrder: string[] = []
postcss.parse(css).walkAtRules('layer', (atRule) => {
  for (const name of atRule.params.split(',')) {
    const trimmed = name.trim()
    if (trimmed && !layerOrder.includes(trimmed)) layerOrder.push(trimmed)
  }
})

const tokenPattern =
  /::?[\w-]+(?:\([^)]*\))?|\.[\w-]+|#[\w-]+|\[[^\]]*\]|[\w-]+|\*/g

function compoundMatches(compound: string, allowed: string[]) {
  const tokens = compound.match(tokenPattern) ?? []
  return tokens.every((token) => allowed.includes(token))
}

function matchesChain(
  selector: string,
  subject: string[],
  ancestors: string[]
) {
  const compounds = selector.split(/\s*[>+~]\s*|\s+/).filter(Boolean)
  const last = compounds[compounds.length - 1]
  if (!last || !compoundMatches(last, subject)) return false
  return compounds
    .slice(0, -1)
    .every((compound) => compoundMatches(compound, [...ancestors, ...subject]))
}

function elementCount(selector: string) {
  const withoutAttributes = selector.replace(/\[[^\]]*\]/g, '')
  return (withoutAttributes.match(/(?:^|[\s>+~])[a-z][\w-]*/g) ?? []).length
}

function cascadeWinner(prop: string, subject: string[], ancestors: string[]) {
  const matches: { rank: number[]; value: string }[] = []
  let order = 0
  postcss.parse(css).walkRules((rule) => {
    order += 1
    let layerRank = Number.POSITIVE_INFINITY
    for (
      let parent: postcss.Node | undefined = rule.parent;
      parent;
      parent = parent.parent
    ) {
      if (parent.type !== 'atrule') continue
      const atRule = parent as postcss.AtRule
      if (
        atRule.name === 'media' &&
        /print|prefers-color-scheme|min-width/.test(atRule.params)
      ) {
        return
      }
      if (atRule.name === 'layer') {
        layerRank = layerOrder.indexOf(atRule.params.trim())
      }
    }
    rule.walkDecls(prop, (decl) => {
      if (decl.parent !== rule) return
      for (const raw of rule.selectors) {
        const selector = normalizeSelector(raw)
        if (!matchesChain(selector, subject, ancestors)) continue
        matches.push({
          rank: [
            decl.important ? 1 : 0,
            layerRank,
            specificity(selector),
            elementCount(selector),
            order
          ],
          value: decl.value.trim()
        })
      }
    })
  })
  matches.sort((a, b) => {
    for (let i = 0; i < a.rank.length; i += 1) {
      if (a.rank[i] !== b.rank[i]) return a.rank[i] < b.rank[i] ? -1 : 1
    }
    return 0
  })
  return matches[matches.length - 1]?.value
}

const diagramFigure = ['figure', '.mermaid']
const pageAncestors = ['.prose', 'body', 'main', 'article', ':root', 'html']

describe('site css mermaid narrow screen scrolling', () => {
  it('scrolls the diagram frame horizontally', () => {
    expect(cascadeWinner('overflow-x', diagramFigure, pageAncestors)).toBe(
      'auto'
    )
  })

  it.each(['mermaid-light', 'mermaid-dark'])(
    'keeps the %s image at natural width by lifting the max-width cap',
    (image) => {
      expect(
        cascadeWinner(
          'max-width',
          ['img', `.${image}`],
          [...pageAncestors, ...diagramFigure]
        )
      ).toBe('none')
    }
  )
})

const calloutBase = /\.callout(?![\w-])/
const calloutTypes = ['note', 'tip', 'warning', 'tradeoff']
const calloutSurfaceProps = [
  'background',
  'background-color',
  'border',
  'border-left',
  'border-inline-start',
  'border-color',
  'border-left-color',
  'border-inline-start-color'
]
const calloutBackgroundProps = ['background', 'background-color']

describe('site css callouts', () => {
  it('sets callouts apart from body text with a border or background from color tokens', () => {
    const tokens = declaredTokens(css)
    const values = declaredValues(
      (selector) => calloutBase.test(selector),
      calloutSurfaceProps
    )
    const referenced = values.flatMap((value) =>
      [...value.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1])
    )
    expect(
      referenced.filter(
        (name) => name.startsWith('--color-') && tokens.includes(name)
      ).length
    ).toBeGreaterThan(0)
  })

  it.each(screenPalettes)(
    'callout label text meets AA contrast against the callout background for %s',
    (_label, palette) => {
      const colors = resolveColors(css, palette)
      const declared = declaredValues(
        (selector) =>
          calloutBase.test(selector) ||
          calloutTypes.some((type) =>
            new RegExp(`\\.callout-${type}(?![\\w-])`).test(selector)
          ),
        calloutBackgroundProps
      )
      const backgrounds =
        declared.length > 0
          ? declared.map((value) => resolveVar(value, colors))
          : [colors['--color-surface']]
      const labelColors = declaredValues(
        (selector) => /\.callout-label(?![\w-])/.test(selector),
        ['color']
      )
      expect(labelColors.length, 'label has a color rule').toBeGreaterThan(0)

      for (const background of backgrounds) {
        expect(background).toMatch(/^#[0-9a-f]{6}$/i)
        for (const value of labelColors) {
          const color = resolveVar(value, colors)
          expect(color, 'label color resolves').toMatch(/^#[0-9a-f]{6}$/i)
          expect(
            contrastRatio(color, background),
            `label ${color} against ${background}`
          ).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  )
})

describe('site css code block wrapper', () => {
  const wrapperSelector = /\.code-block(?![\w-])/

  it('styles the copy button wrapper as a stylesheet component', () => {
    let declarations = 0
    postcss.parse(css).walkRules((rule) => {
      if (!rule.selectors.some((selector) => wrapperSelector.test(selector))) {
        return
      }
      rule.walkDecls(() => {
        declarations += 1
      })
    })
    expect(declarations).toBeGreaterThan(0)
  })

  it('keeps the wrapper itself from scrolling horizontally', () => {
    const overflows = declaredValues(
      (selector) =>
        wrapperSelector.test(selector) && !/\b(pre|button)\b/.test(selector),
      ['overflow', 'overflow-x']
    )
    for (const value of overflows) {
      expect(value.trim()).not.toMatch(/\b(auto|scroll)\b/)
    }
  })
})

describe('site css contrast', () => {
  it.each(screenPalettes)(
    'body text and links meet AA contrast against the background for %s',
    (_label, palette) => {
      const colors = resolveColors(css, palette)
      expect(
        contrastRatio(colors['--color-text'], colors['--color-surface'])
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrastRatio(colors['--color-link'], colors['--color-surface'])
      ).toBeGreaterThanOrEqual(4.5)
    }
  )

  it.each(printPalettes)(
    'print uses a white background with high contrast text for %s',
    (_label, palette) => {
      const colors = resolveColors(css, { ...palette, print: true })
      expect(colors['--color-surface']).toBe('#ffffff')
      expect(
        contrastRatio(colors['--color-text'], '#ffffff')
      ).toBeGreaterThanOrEqual(7)
    }
  )
})
