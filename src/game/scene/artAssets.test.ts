import { describe, expect, it } from 'vitest'
import { getFrame, listAnimations, type SpriteManifest } from './artAssets'

const manifest: SpriteManifest = {
  chef: {
    file: 'chef.png',
    frameWidth: 64,
    frameHeight: 64,
    animations: {
      idle: { start: 0, end: 3, frameRate: 4, repeat: -1 },
      select: { start: 12, end: 17, frameRate: 8, repeat: 0 },
    },
  },
  dishes: {
    file: 'dishes.png',
    frameWidth: 32,
    frameHeight: 24,
    frames: { 'lime-juice': 1 },
  },
}

describe('listAnimations', () => {
  it('names each animation after its sheet and skips sheets without animations', () => {
    expect(listAnimations(manifest)).toEqual([
      { key: 'chef/idle', sheet: 'chef', start: 0, end: 3, frameRate: 4, repeat: -1 },
      { key: 'chef/select', sheet: 'chef', start: 12, end: 17, frameRate: 8, repeat: 0 },
    ])
  })
})

describe('getFrame', () => {
  it('returns the frame number for a named frame', () => {
    expect(getFrame(manifest, 'dishes', 'lime-juice')).toBe(1)
  })

  it('fails with the sheet and frame names when the frame does not exist', () => {
    expect(() => getFrame(manifest, 'dishes', 'pizza')).toThrow(
      'Frame "pizza" not found in sprite sheet "dishes"',
    )
  })
})
