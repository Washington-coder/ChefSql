import { describe, expect, it } from 'vitest'
import { getFrameAt, getFrameRect } from './spriteFrames'

describe('getFrameRect', () => {
  const sheet = { file: 'chef.png', frameWidth: 64, frameHeight: 96 }

  it.each([
    [0, 0, 0],
    [3, 192, 0],
    [4, 0, 96],
    [9, 64, 192],
  ])('finds frame %i in a sheet with four columns', (frame, x, y) => {
    expect(getFrameRect(sheet, frame, 256)).toEqual({ x, y, width: 64, height: 96 })
  })
})

describe('getFrameAt', () => {
  const loop = { start: 4, end: 7, frameRate: 10, repeat: -1 }

  it('advances one frame at a time at the animation speed', () => {
    expect([0, 99, 100, 350].map((time) => getFrameAt(loop, time))).toEqual([4, 4, 5, 7])
  })

  it('starts over when the animation loops forever', () => {
    expect(getFrameAt(loop, 400)).toBe(4)
    expect(getFrameAt(loop, 40_500)).toBe(5)
  })

  it('stops at the last frame when the animation plays once', () => {
    const once = { ...loop, repeat: 0 }

    expect(getFrameAt(once, 300)).toBe(7)
    expect(getFrameAt(once, 400)).toBe(7)
    expect(getFrameAt(once, 40_500)).toBe(7)
  })

  it('plays again as many times as the animation asks for', () => {
    const twice = { ...loop, repeat: 1 }

    expect(getFrameAt(twice, 400)).toBe(4)
    expect(getFrameAt(twice, 800)).toBe(7)
  })
})
