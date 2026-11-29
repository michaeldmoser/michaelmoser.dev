import {
  applyKey,
  type Frame,
  fitView,
  type KeyCommand,
  keyCommand,
  type Point,
  panBy,
  pinchView,
  type View,
  wheelFactor,
  zoomAt
} from '../../../lib/diagram-viewer.ts'

let dialogCount = 0

function isPlainActivation(event: MouseEvent): boolean {
  return (
    event.button === 0 &&
    !event.defaultPrevented &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text = ''
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}

function controlButton(text: string, label: string): HTMLButtonElement {
  const button = element('button', 'diagram-viewer-button', text)
  button.type = 'button'
  button.setAttribute('aria-label', label)
  return button
}

async function naturalSize(images: HTMLImageElement[]) {
  await Promise.all(images.map((image) => image.decode().catch(() => {})))
  const image = images.find((candidate) => candidate.naturalWidth > 0)
  return {
    width: image?.naturalWidth || 1,
    height: image?.naturalHeight || 1
  }
}

function openViewer(link: HTMLAnchorElement, figure: HTMLElement) {
  const id = `diagram-viewer-${++dialogCount}`
  const sources = [...figure.querySelectorAll<HTMLImageElement>(':scope > img')]
  const titleText =
    figure.dataset.title || sources[0]?.alt || link.textContent || ''

  const dialog = element('dialog', 'diagram-viewer')
  dialog.setAttribute('aria-labelledby', `${id}-title`)

  const header = element('div', 'diagram-viewer-header')
  const title = element('h2', 'diagram-viewer-title', titleText)
  title.id = `${id}-title`
  const controls = element('div', 'diagram-viewer-controls')
  const zoomIn = controlButton('+', 'Zoom in')
  const zoomOut = controlButton('−', 'Zoom out')
  const reset = controlButton('Reset', 'Reset zoom')
  const close = controlButton('Close', 'Close diagram')
  controls.append(zoomIn, zoomOut, reset, close)
  header.append(title, controls)
  dialog.append(header)

  if (figure.dataset.description) {
    const description = element(
      'p',
      'diagram-viewer-description',
      figure.dataset.description
    )
    description.id = `${id}-description`
    description.hidden = true
    dialog.setAttribute('aria-describedby', description.id)
    dialog.append(description)
  }

  const stage = element('div', 'diagram-viewer-stage')
  const canvas = element('div', 'diagram-viewer-canvas')
  const images = sources.map((source) => {
    const image = source.cloneNode() as HTMLImageElement
    image.draggable = false
    return image
  })
  canvas.append(...images)
  stage.append(canvas)
  dialog.append(stage)

  let content = { width: 1, height: 1 }
  let view: View = { scale: 1, x: 0, y: 0 }

  const frame = (): Frame => ({
    content,
    viewport: { width: stage.clientWidth, height: stage.clientHeight }
  })

  const show = (next: View) => {
    view = panBy(next, 0, 0, frame())
    canvas.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`
  }

  const command = (name: KeyCommand) => show(applyKey(view, name, frame()))

  const stagePoint = (event: { clientX: number; clientY: number }): Point => {
    const rect = stage.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const pointers = new Map<number, Point>()
  let pinch: { start: View; from: [Point, Point] } | null = null

  const beginPinch = () => {
    const [a, b] = [...pointers.values()]
    pinch = { start: view, from: [a, b] }
  }

  stage.addEventListener('pointerdown', (event) => {
    stage.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, stagePoint(event))
    if (pointers.size === 2) beginPinch()
  })

  stage.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    const current = stagePoint(event)
    pointers.set(event.pointerId, current)
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      show(pinchView(pinch.start, pinch.from, [a, b], frame()))
    } else if (pointers.size === 1) {
      show(panBy(view, current.x - previous.x, current.y - previous.y, frame()))
    }
  })

  const endPointer = (event: PointerEvent) => {
    pointers.delete(event.pointerId)
    pinch = null
    if (pointers.size === 2) beginPinch()
  }
  stage.addEventListener('pointerup', endPointer)
  stage.addEventListener('pointercancel', endPointer)

  stage.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault()
      show(
        zoomAt(
          view,
          wheelFactor(event.deltaY, event.deltaMode),
          stagePoint(event),
          frame()
        )
      )
    },
    { passive: false }
  )

  dialog.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const name = keyCommand(event.key)
    if (name === null) return
    event.preventDefault()
    command(name)
  })

  zoomIn.addEventListener('click', () => command('zoom-in'))
  zoomOut.addEventListener('click', () => command('zoom-out'))
  reset.addEventListener('click', () => command('reset'))
  close.addEventListener('click', () => dialog.close())

  const refit = () => show(fitView(frame()))
  window.addEventListener('resize', refit)

  const root = document.documentElement
  const scrollY = window.scrollY
  const overflow = root.style.overflow

  dialog.addEventListener('close', () => {
    window.removeEventListener('resize', refit)
    dialog.remove()
    root.style.overflow = overflow
    link.focus({ preventScroll: true })
    window.scrollTo({ top: scrollY, behavior: 'instant' })
  })

  root.style.overflow = 'hidden'
  document.body.append(dialog)
  dialog.showModal()

  naturalSize(images).then((size) => {
    content = size
    refit()
  })
}

document.addEventListener('click', (event) => {
  if (!isPlainActivation(event)) return
  const target = event.target
  if (!(target instanceof Element)) return
  const link = target.closest<HTMLAnchorElement>('a.mermaid-expand')
  const figure = link?.closest<HTMLElement>('figure.mermaid')
  if (!link || !figure || typeof HTMLDialogElement !== 'function') return
  event.preventDefault()
  openViewer(link, figure)
})
