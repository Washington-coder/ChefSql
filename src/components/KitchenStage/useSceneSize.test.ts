import { describe, expect, it } from 'vitest'
import { calculateSceneSize } from './useSceneSize'

describe('calculateSceneSize', () => {
  it.each([
    ['a desktop', 1440, 900, 1, { width: 1440, height: 432, pixelScale: 4 }],
    ['a short laptop', 1366, 768, 1, { width: 1366, height: 324, pixelScale: 3 }],
    ['a tablet with a dense screen', 820, 1180, 2, { width: 1640, height: 540, pixelScale: 5 }],
    ['a very short window', 1440, 200, 1, { width: 1440, height: 108, pixelScale: 1 }],
    ['a phone', 360, 800, 3, { width: 1080, height: 324, pixelScale: 3 }],
  ])('fits %s with whole art pixels', (_, width, height, pixelRatio, size) => {
    expect(calculateSceneSize(width, height, pixelRatio)).toEqual({ ...size, pixelRatio })
  })
})
