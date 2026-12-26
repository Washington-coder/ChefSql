import { describe, expect, it, vi } from 'vitest'
import { PIXEL_COLORS } from '../art/colors'
import { PixelPainter } from './PixelPainter'

describe('PixelPainter', () => {
  it('scales the art to whole screen pixels, inside moved and flipped groups', () => {
    const fillRect = vi.fn()
    const painter = new PixelPainter(fillRect, 3)

    painter.group(10.1, 5, -1, 1, () => painter.rect(1, 0, 2, 1, '#ffffff'))

    expect(fillRect).toHaveBeenCalledExactlyOnceWith(21, 15, 6, 3, '#ffffff', 1)
  })

  it('leaves no gap between neighbor pixels at any position', () => {
    const fillRect = vi.fn()
    const painter = new PixelPainter(fillRect, 3)

    painter.group(0.45, 0, 1.3, 1, () => {
      painter.rect(0, 0, 1, 1, '#ffffff')
      painter.rect(1, 0, 1, 1, '#ffffff')
    })

    const [[firstX, , firstWidth], [secondX]] = fillRect.mock.calls as number[][]
    expect(firstX + firstWidth).toBe(secondX)
  })

  it('draws each letter of the art with its color and multiplies nested fades', () => {
    const fillRect = vi.fn()
    const painter = new PixelPainter(fillRect, 1)

    painter.fade(0.5, () => painter.fade(0.5, () => painter.art(['r.', '.g'], 0, 0)))

    expect(fillRect.mock.calls).toEqual([
      [0, 0, 1, 1, PIXEL_COLORS.r, 0.25],
      [1, 1, 1, 1, PIXEL_COLORS.g, 0.25],
    ])
  })
})
