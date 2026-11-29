import { describe, expect, it } from 'vitest'
import type { Frame, Point, View } from '#lib/diagram-viewer.ts'
import {
  applyKey,
  fitView,
  keyCommand,
  MAX_SCALE,
  panBy,
  pinchView,
  wheelFactor,
  zoomAt
} from '#lib/diagram-viewer.ts'

function contentPointUnder(view: View, point: Point) {
  return {
    x: (point.x - view.x) / view.scale,
    y: (point.y - view.y) / view.scale
  }
}

describe('fitView', () => {
  it('scales a content wider than the viewport to its width and centres it vertically', () => {
    const view = fitView({
      content: { width: 2000, height: 500 },
      viewport: { width: 1000, height: 800 }
    })

    expect(view.scale).toBeCloseTo(0.5)
    expect(view.x).toBeCloseTo(0)
    expect(view.y).toBeCloseTo(275)
  })

  it('scales a content taller than the viewport to its height and centres it horizontally', () => {
    const view = fitView({
      content: { width: 400, height: 2000 },
      viewport: { width: 800, height: 600 }
    })

    expect(view.scale).toBeCloseTo(0.3)
    expect(view.x).toBeCloseTo(340)
    expect(view.y).toBeCloseTo(0)
  })

  it('keeps a content smaller than the viewport at its natural size and centres it', () => {
    const view = fitView({
      content: { width: 200, height: 100 },
      viewport: { width: 800, height: 600 }
    })

    expect(view.scale).toBeCloseTo(1)
    expect(view.x).toBeCloseTo(300)
    expect(view.y).toBeCloseTo(250)
  })
})

describe('zoomAt', () => {
  const frame: Frame = {
    content: { width: 1000, height: 800 },
    viewport: { width: 500, height: 400 }
  }

  function expectFixedPoint(before: View, after: View, point: Point) {
    const expected = contentPointUnder(before, point)
    const actual = contentPointUnder(after, point)
    expect(actual.x).toBeCloseTo(expected.x)
    expect(actual.y).toBeCloseTo(expected.y)
  }

  it('keeps the content point under the pointer fixed while zooming in', () => {
    const before: View = { scale: 1, x: -250, y: -200 }
    const point = { x: 100, y: 100 }

    const after = zoomAt(before, 2, point, frame)

    expect(after.scale).toBeCloseTo(2)
    expectFixedPoint(before, after, point)
  })

  it('stops zooming in at the maximum scale and keeps the pointer fixed', () => {
    const before: View = { scale: 4, x: -1000, y: -800 }
    const point = { x: 250, y: 200 }

    const after = zoomAt(before, 4, point, frame)

    expect(after.scale).toBeCloseTo(MAX_SCALE)
    expectFixedPoint(before, after, point)
  })

  it('stops zooming out at the fit scale and keeps the pointer fixed', () => {
    const before: View = { scale: 1, x: -250, y: -200 }
    const point = { x: 250, y: 200 }

    const after = zoomAt(before, 0.1, point, frame)

    expect(after.scale).toBeCloseTo(fitView(frame).scale)
    expectFixedPoint(before, after, point)
  })
})

describe('panBy', () => {
  const frame: Frame = {
    content: { width: 1000, height: 200 },
    viewport: { width: 500, height: 400 }
  }
  const start: View = { scale: 1, x: -100, y: 100 }

  it('moves the view by the drag distance on an axis the content overflows', () => {
    const after = panBy(start, -50, 0, frame)

    expect(after.scale).toBeCloseTo(1)
    expect(after.x).toBeCloseTo(-150)
  })

  it('stops dragging at the left edge of the content', () => {
    const after = panBy(start, 1000, 0, frame)

    expect(after.x).toBeCloseTo(0)
  })

  it('stops dragging at the right edge of the content', () => {
    const after = panBy(start, -1000, 0, frame)

    expect(after.x).toBeCloseTo(-500)
  })

  it('keeps an axis the content does not fill centred however far it is dragged', () => {
    const after = panBy(start, 0, 75, frame)

    expect(after.y).toBeCloseTo(100)
  })

  it('stops dragging at the top and bottom edges of content taller than the viewport', () => {
    const tall: Frame = {
      content: { width: 200, height: 1000 },
      viewport: { width: 400, height: 500 }
    }
    const view: View = { scale: 1, x: 100, y: -100 }

    expect(panBy(view, 0, 1000, tall).y).toBeCloseTo(0)
    expect(panBy(view, 0, -1000, tall).y).toBeCloseTo(-500)
  })
})

describe('pinchView', () => {
  const frame: Frame = {
    content: { width: 1000, height: 800 },
    viewport: { width: 500, height: 400 }
  }

  it('scales by the ratio of the finger distances around a fixed midpoint', () => {
    const start: View = { scale: 1, x: -250, y: -200 }

    const after = pinchView(
      start,
      [
        { x: 200, y: 200 },
        { x: 300, y: 200 }
      ],
      [
        { x: 150, y: 200 },
        { x: 350, y: 200 }
      ],
      frame
    )

    expect(after.scale).toBeCloseTo(2)
    expect(after.x).toBeCloseTo(-750)
    expect(after.y).toBeCloseTo(-600)
  })

  it('moves the view with the midpoint when the finger distance stays constant', () => {
    const start: View = { scale: 1, x: -250, y: -200 }

    const after = pinchView(
      start,
      [
        { x: 200, y: 200 },
        { x: 300, y: 200 }
      ],
      [
        { x: 240, y: 230 },
        { x: 340, y: 230 }
      ],
      frame
    )

    expect(after.scale).toBeCloseTo(1)
    expect(after.x).toBeCloseTo(-210)
    expect(after.y).toBeCloseTo(-170)
  })

  it('stops scaling at the maximum scale while keeping the midpoint fixed', () => {
    const start: View = { scale: 4, x: -1000, y: -800 }

    const after = pinchView(
      start,
      [
        { x: 200, y: 200 },
        { x: 300, y: 200 }
      ],
      [
        { x: 50, y: 200 },
        { x: 450, y: 200 }
      ],
      frame
    )

    expect(after.scale).toBeCloseTo(MAX_SCALE)
    expect(after.x).toBeCloseTo(-2250)
    expect(after.y).toBeCloseTo(-1800)
  })
})

describe('wheelFactor', () => {
  it('zooms in when scrolling up and out when scrolling down', () => {
    expect(wheelFactor(-100, 0)).toBeGreaterThan(1)
    expect(wheelFactor(100, 0)).toBeLessThan(1)
  })

  it('leaves the scale unchanged for a zero delta', () => {
    expect(wheelFactor(0, 0)).toBe(1)
    expect(wheelFactor(0, 1)).toBe(1)
  })

  it('zooms in and back out by the same amount for opposite deltas', () => {
    expect(wheelFactor(-40, 0) * wheelFactor(40, 0)).toBeCloseTo(1)
  })

  it('treats a line-mode delta as a larger movement than the same number of pixels', () => {
    expect(wheelFactor(-3, 1)).toBeGreaterThan(wheelFactor(-3, 0))
    expect(wheelFactor(3, 1)).toBeLessThan(wheelFactor(3, 0))
  })
})

describe('keyCommand', () => {
  it.each([
    ['+', 'zoom-in'],
    ['=', 'zoom-in'],
    ['-', 'zoom-out'],
    ['ArrowLeft', 'pan-left'],
    ['ArrowRight', 'pan-right'],
    ['ArrowUp', 'pan-up'],
    ['ArrowDown', 'pan-down'],
    ['0', 'reset']
  ])('maps %s to %s', (key, command) => {
    expect(keyCommand(key)).toBe(command)
  })

  it.each(['Escape', 'a', 'Enter', ' '])('leaves %j unhandled', (key) => {
    expect(keyCommand(key)).toBeNull()
  })
})

describe('applyKey', () => {
  const frame: Frame = {
    content: { width: 1000, height: 800 },
    viewport: { width: 500, height: 400 }
  }
  const centre = { x: 250, y: 200 }

  it('zooms in about the viewport centre', () => {
    const before: View = { scale: 1, x: -250, y: -200 }

    const after = applyKey(before, 'zoom-in', frame)

    expect(after.scale).toBeGreaterThan(1)
    const expected = contentPointUnder(before, centre)
    const actual = contentPointUnder(after, centre)
    expect(actual.x).toBeCloseTo(expected.x)
    expect(actual.y).toBeCloseTo(expected.y)
  })

  it('zooms out about the viewport centre', () => {
    const before: View = { scale: 2, x: -750, y: -600 }

    const after = applyKey(before, 'zoom-out', frame)

    expect(after.scale).toBeLessThan(2)
    const expected = contentPointUnder(before, centre)
    const actual = contentPointUnder(after, centre)
    expect(actual.x).toBeCloseTo(expected.x)
    expect(actual.y).toBeCloseTo(expected.y)
  })

  it('pans left by a tenth of the viewport width, bringing more of the content left side into view', () => {
    const after = applyKey({ scale: 1, x: -250, y: -200 }, 'pan-left', frame)

    expect(after.x).toBeCloseTo(-200)
    expect(after.y).toBeCloseTo(-200)
  })

  it('pans right by a tenth of the viewport width, bringing more of the content right side into view', () => {
    const after = applyKey({ scale: 1, x: -250, y: -200 }, 'pan-right', frame)

    expect(after.x).toBeCloseTo(-300)
    expect(after.y).toBeCloseTo(-200)
  })

  it('pans up by a tenth of the viewport height, bringing more of the content top into view', () => {
    const after = applyKey({ scale: 1, x: -250, y: -200 }, 'pan-up', frame)

    expect(after.x).toBeCloseTo(-250)
    expect(after.y).toBeCloseTo(-160)
  })

  it('pans down by a tenth of the viewport height, bringing more of the content bottom into view', () => {
    const after = applyKey({ scale: 1, x: -250, y: -200 }, 'pan-down', frame)

    expect(after.x).toBeCloseTo(-250)
    expect(after.y).toBeCloseTo(-240)
  })

  it('resets to the fitted view', () => {
    const after = applyKey({ scale: 3, x: -900, y: -700 }, 'reset', frame)

    const fit = fitView(frame)
    expect(after.scale).toBeCloseTo(fit.scale)
    expect(after.x).toBeCloseTo(fit.x)
    expect(after.y).toBeCloseTo(fit.y)
  })
})
