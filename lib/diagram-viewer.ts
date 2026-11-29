export const MAX_SCALE = 8

export type Size = { width: number; height: number }

export type Point = { x: number; y: number }

export type View = { scale: number; x: number; y: number }

export type Frame = { content: Size; viewport: Size }

export function fitView({ content, viewport }: Frame): View {
  const scale = Math.min(
    1,
    viewport.width / content.width,
    viewport.height / content.height
  )
  return {
    scale,
    x: (viewport.width - content.width * scale) / 2,
    y: (viewport.height - content.height * scale) / 2
  }
}

function clampAxis(offset: number, content: number, viewport: number): number {
  if (content <= viewport) return (viewport - content) / 2
  return Math.min(0, Math.max(viewport - content, offset))
}

export function panBy(
  view: View,
  dx: number,
  dy: number,
  { content, viewport }: Frame
): View {
  return {
    scale: view.scale,
    x: clampAxis(view.x + dx, content.width * view.scale, viewport.width),
    y: clampAxis(view.y + dy, content.height * view.scale, viewport.height)
  }
}

export function zoomAt(
  view: View,
  factor: number,
  point: Point,
  frame: Frame
): View {
  const scale = Math.min(
    MAX_SCALE,
    Math.max(fitView(frame).scale, view.scale * factor)
  )
  const ratio = scale / view.scale
  return {
    scale,
    x: point.x - (point.x - view.x) * ratio,
    y: point.y - (point.y - view.y) * ratio
  }
}

function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

const WHEEL_SENSITIVITY = 0.002
const PIXELS_PER_LINE = 16
const DOM_DELTA_LINE = 1

export function wheelFactor(deltaY: number, deltaMode: number): number {
  const pixels =
    deltaMode === DOM_DELTA_LINE ? deltaY * PIXELS_PER_LINE : deltaY
  return Math.exp(-pixels * WHEEL_SENSITIVITY)
}

export type KeyCommand =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right'
  | 'pan-up'
  | 'pan-down'
  | 'reset'

const KEY_COMMANDS: Record<string, KeyCommand> = {
  '+': 'zoom-in',
  '=': 'zoom-in',
  '-': 'zoom-out',
  ArrowLeft: 'pan-left',
  ArrowRight: 'pan-right',
  ArrowUp: 'pan-up',
  ArrowDown: 'pan-down',
  '0': 'reset'
}

const KEY_ZOOM_STEP = 1.25
const KEY_PAN_FRACTION = 0.1

export function keyCommand(key: string): KeyCommand | null {
  return Object.hasOwn(KEY_COMMANDS, key) ? KEY_COMMANDS[key] : null
}

export function applyKey(view: View, command: KeyCommand, frame: Frame): View {
  const { width, height } = frame.viewport
  const centre = { x: width / 2, y: height / 2 }
  const stepX = width * KEY_PAN_FRACTION
  const stepY = height * KEY_PAN_FRACTION
  switch (command) {
    case 'zoom-in':
      return zoomAt(view, KEY_ZOOM_STEP, centre, frame)
    case 'zoom-out':
      return zoomAt(view, 1 / KEY_ZOOM_STEP, centre, frame)
    case 'pan-left':
      return panBy(view, stepX, 0, frame)
    case 'pan-right':
      return panBy(view, -stepX, 0, frame)
    case 'pan-up':
      return panBy(view, 0, stepY, frame)
    case 'pan-down':
      return panBy(view, 0, -stepY, frame)
    case 'reset':
      return fitView(frame)
  }
}

export function pinchView(
  start: View,
  from: [Point, Point],
  to: [Point, Point],
  frame: Frame
): View {
  const fromMid = midpoint(...from)
  const toMid = midpoint(...to)
  const zoomed = zoomAt(
    start,
    distance(...to) / distance(...from),
    fromMid,
    frame
  )
  return panBy(zoomed, toMid.x - fromMid.x, toMid.y - fromMid.y, frame)
}
