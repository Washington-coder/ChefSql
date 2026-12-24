import { describe, expect, it } from 'vitest'
import { calculateSceneZoom } from './useSceneZoom'

describe('calculateSceneZoom', () => {
  it.each([
    ['a desktop', 1440, 900, 1, 3],
    ['a short laptop', 1366, 768, 1, 2],
    ['a tablet with a dense screen', 820, 1180, 2, 1.5],
    ['a very short window', 1440, 200, 1, 1],
    ['a phone', 360, 800, 3, 0.75],
  ])('fits %s', (_, width, height, pixelRatio, zoom) => {
    expect(calculateSceneZoom(width, height, pixelRatio)).toBe(zoom)
  })
})
