import { describe, expect, it, vi } from 'vitest'
import { getEyeOpening, mixColor, Timeline, wave } from './motion'

describe('Timeline', () => {
  it('moves a value over time and resolves at the end', async () => {
    const timeline = new Timeline()
    const chef = { x: 0 }
    const onFinish = vi.fn()
    void timeline.animate(chef, { x: 10 }, 1, 'linear').then(onFinish)

    timeline.advance(0.5)
    await Promise.resolve()
    expect(chef.x).toBe(5)
    expect(onFinish).not.toHaveBeenCalled()

    timeline.advance(0.5)
    await Promise.resolve()
    expect(chef.x).toBe(10)
    expect(onFinish).toHaveBeenCalledOnce()
  })

  it('waits for the delay and starts from where the target is by then', () => {
    const timeline = new Timeline()
    const chef = { x: 0 }
    void timeline.animate(chef, { x: 10 }, 1, 'linear', 1)

    timeline.advance(0.9)
    chef.x = 8
    timeline.advance(0.6)

    expect(chef.x).toBe(9)
  })

  it('replaces an older movement of the same property only', () => {
    const timeline = new Timeline()
    const chef = { x: 0, y: 0 }
    void timeline.animate(chef, { x: 10 }, 1, 'linear')
    void timeline.animate(chef, { y: 10 }, 1, 'linear')
    void timeline.animate(chef, { x: -10 }, 1, 'linear')

    timeline.advance(1)

    expect(chef).toEqual({ x: -10, y: 10 })
  })

  it.each(['smooth', 'out', 'in', 'back', 'spring'] as const)(
    'ends "%s" at the target',
    (easing) => {
      const timeline = new Timeline()
      const chef = { x: 0 }
      void timeline.animate(chef, { x: 10 }, 1, easing)

      timeline.advance(2)

      expect(chef.x).toBe(10)
    },
  )
})

describe('idle motion', () => {
  it('stands still when the player prefers less motion', () => {
    const clock = { time: 0.08, isStill: true }

    expect(wave(clock, 5, 2, 1)).toBe(0)
    expect(getEyeOpening(clock, 0)).toBe(1)
    expect(getEyeOpening({ ...clock, isStill: false }, 0)).toBeLessThan(0.1)
  })
})

describe('mixColor', () => {
  it('blends each channel and keeps the ends exact', () => {
    expect(mixColor('#000000', '#ff8000', 0.5)).toBe('#804000')
    expect(mixColor('#123456', '#ffffff', 0)).toBe('#123456')
    expect(mixColor('#123456', '#ffffff', 1)).toBe('#ffffff')
  })
})
