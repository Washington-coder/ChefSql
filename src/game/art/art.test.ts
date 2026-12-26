// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { CHEF_ART, CUSTOMER_LOOKS, HAIR_ART, PROFILE_ART, SUPPLIER_ART } from './characters'
import { PIXEL_COLORS } from './colors'
import { DIGIT_ART } from './digits'
import { DISH_ART } from './dishes'
import { FOOD_ART } from './foods'
import { ICON_ART } from './icons'
import { toPixelRuns, type PixelArt } from './pixelArt'

const COLORED_ART: [string, PixelArt][] = Object.entries({ ...DISH_ART, ...FOOD_ART, ...ICON_ART })
const PIECES: [string, PixelArt][] = Object.entries({
  ...CHEF_ART,
  ...SUPPLIER_ART,
  ...PROFILE_ART,
  ...HAIR_ART,
  ...DIGIT_ART,
})

describe('pixel art', () => {
  it.each([...COLORED_ART, ...PIECES])('"%s" has rows of the same width', (_, art) => {
    expect(new Set(art.map((row) => row.length)).size).toBe(1)
  })

  it.each(COLORED_ART)('"%s" only uses letters that have a color', (_, art) => {
    const letters = new Set(art.join('').replaceAll('.', ''))

    expect(letters.size).toBeGreaterThan(0)
    expect([...letters].filter((letter) => !(letter in PIXEL_COLORS))).toEqual([])
  })

  it('has eight different customers', () => {
    expect(new Set(CUSTOMER_LOOKS.map((look) => JSON.stringify(look))).size).toBe(8)
  })
})

describe('toPixelRuns', () => {
  it('joins equal neighbors into rectangles and skips transparent pixels', () => {
    expect(toPixelRuns(['rr.g', 'rr..'])).toEqual([
      { x: 0, y: 0, width: 2, height: 2, letter: 'r' },
      { x: 3, y: 0, width: 1, height: 1, letter: 'g' },
    ])
  })

  it('keeps shapes of different widths apart', () => {
    expect(toPixelRuns(['r.', 'rr'])).toEqual([
      { x: 0, y: 0, width: 1, height: 1, letter: 'r' },
      { x: 0, y: 1, width: 2, height: 1, letter: 'r' },
    ])
  })
})
