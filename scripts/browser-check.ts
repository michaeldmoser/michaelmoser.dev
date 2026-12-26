import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'

type StepResult = {
  result?: unknown
  requests?: { status: number; url: string }[]
  messages?: { type: string; text: string }[]
  errors?: { text: string }[]
}
type Step = { success: boolean; error: string | null; result: StepResult }
type Probe = {
  webdriver: boolean
  title: string
  h1: number
  overflow: number
  brokenImages: string[]
  links: string[]
}
type Job = { name: string; run: (session: string) => Promise<string[]> }

const CONCURRENCY = 4
const VIEWPORTS = {
  desktop: ['1440', '900'],
  mobile: ['390', '844']
}

const site = JSON.parse(await readFile('src/_data/site.json', 'utf8'))
const base = new URL(process.argv[2] ?? site.url).origin
const visible = process.env.SHOW_BROWSER === '1'

const env: NodeJS.ProcessEnv = {
  ...process.env,
  AGENT_BROWSER_HEADED: 'true',
  AGENT_BROWSER_ARGS: [
    '--disable-blink-features=AutomationControlled',
    ...(visible ? [] : ['--ozone-platform=x11'])
  ].join(',')
}
if (!visible) {
  delete env.DISPLAY
  delete env.WAYLAND_DISPLAY
}

function agentBrowser(args: string[], input = ''): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile(
      'agent-browser',
      args,
      { env, timeout: 45_000, maxBuffer: 32 * 1024 * 1024 },
      (error, stdout, stderr) =>
        stdout.trim() || !error
          ? resolve(stdout)
          : reject(new Error(stderr || error.message))
    )
    child.stdin?.end(input)
  })
}

async function batch(
  session: string,
  commands: string[][]
): Promise<StepResult[]> {
  const output = await agentBrowser(
    ['--session', session, 'batch', '--bail', '--json'],
    JSON.stringify(commands)
  )
  const steps: Step[] | { error: string } = JSON.parse(output)
  if (!Array.isArray(steps)) throw new Error(steps.error)
  const failed = steps.findIndex(({ success }) => !success)
  if (failed !== -1) {
    throw new Error(`${commands[failed].join(' ')}: ${steps[failed].error}`)
  }
  return steps.map(({ result }) => result)
}

const PROBE = `JSON.stringify({
  webdriver: navigator.webdriver,
  title: document.title,
  h1: document.querySelectorAll('h1').length,
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  brokenImages: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src),
  links: [...document.links].map(a => a.href.split('#')[0])
})`

const links = new Set<string>()

function checkPage(path: string, viewport: string[]) {
  return async (session: string): Promise<string[]> => {
    const [, , , probe, network, log, thrown] = await batch(session, [
      ['set', 'viewport', ...viewport],
      ['open', `${base}${path}`],
      ['wait', '--load', 'networkidle'],
      ['eval', PROBE],
      ['network', 'requests', '--status', '400-599'],
      ['console'],
      ['errors']
    ])
    const page: Probe = JSON.parse(String(probe.result))
    for (const link of page.links) {
      const url = new URL(link)
      if (url.origin === base || url.origin === site.url) {
        links.add(`${base}${url.pathname}${url.search}`)
      }
    }
    return [
      ...(page.webdriver ? ['navigator.webdriver is true'] : []),
      ...(page.title ? [] : ['empty title']),
      ...(page.h1 === 1 ? [] : [`expected 1 h1, found ${page.h1}`]),
      ...(page.overflow > 0 ? [`scrolls sideways by ${page.overflow}px`] : []),
      ...page.brokenImages.map((src) => `broken image ${src}`),
      ...(network.requests ?? []).map((r) => `${r.status} from ${r.url}`),
      ...(log.messages ?? [])
        .filter((m) => m.type === 'error')
        .map((m) => `console error: ${m.text}`),
      ...(thrown.errors ?? []).map((e) => `uncaught: ${e.text}`)
    ]
  }
}

async function checkThemeToggle(session: string): Promise<string[]> {
  const theme = ['eval', "document.documentElement.dataset.theme ?? 'system'"]
  const click = ['click', '#theme-toggle']
  const results = await batch(session, [
    ['open', `${base}/`],
    theme,
    click,
    theme,
    click,
    theme,
    ['reload'],
    theme,
    click,
    theme
  ])
  const seen = [1, 3, 5, 7, 9].map((i) => results[i].result).join(' > ')
  const expected = 'system > light > dark > dark > system'
  return seen === expected ? [] : [`expected ${expected}, got ${seen}`]
}

async function checkLink(url: string): Promise<string[]> {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
  await response.body?.cancel()
  return response.ok ? [] : [`status ${response.status}`]
}

let failures = 0

async function attempt(name: string, run: () => Promise<string[]>) {
  const problems = await run().catch((error) => [String(error)])
  if (problems.length === 0) {
    console.log(`ok   ${name}`)
  } else {
    failures += 1
    console.error(`FAIL ${name}\n     ${problems.join('\n     ')}`)
  }
}

const sitemap = await fetch(`${base}/sitemap.xml`)
if (!sitemap.ok) throw new Error(`sitemap.xml: status ${sitemap.status}`)
const paths = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
  ([, loc]) => new URL(loc).pathname
)
if (paths.length === 0) throw new Error('sitemap.xml lists no pages')

const jobs: Job[] = [
  ...paths.flatMap((path) =>
    Object.entries(VIEWPORTS).map(([label, viewport]) => ({
      name: `${path} (${label})`,
      run: checkPage(path, viewport)
    }))
  ),
  { name: 'theme toggle', run: checkThemeToggle }
]

const queue = jobs.entries()
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (const [index, { name, run }] of queue) {
      const session = `browser-check-${process.pid}-${index}`
      await attempt(name, () => run(session))
      await agentBrowser(['--session', session, 'close']).catch(() => {})
    }
  })
)
await Promise.all(
  [...links].map((url) => attempt(`link ${url}`, () => checkLink(url)))
)

process.exit(failures > 0 ? 1 : 0)
