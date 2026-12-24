import { describe, expect, it } from 'vitest'
import { ANGRY_CUSTOMER_PENALTY, HINT_PENALTY, MISSION_BASE_POINTS } from '../config'
import {
  calculateAverageRating,
  calculateDayScore,
  calculateMissionScore,
  calculateStars,
  MAX_MISSION_SCORE,
} from './scoring'

const perfect = { attempts: 1, hintsUsed: 0, patienceLeft: 1 }

describe('calculateMissionScore', () => {
  it('gives the maximum for a fast answer on the first try without hints', () => {
    expect(calculateMissionScore(perfect)).toBe(MAX_MISSION_SCORE)
  })

  it('gives fewer points for more attempts, down to no bonus', () => {
    const scores = [1, 2, 3, 4, 5].map((attempts) =>
      calculateMissionScore({ ...perfect, attempts }),
    )

    expect(scores).toEqual([200, 180, 160, 150, 150])
  })

  it('gives a smaller speed bonus as patience runs out', () => {
    expect(calculateMissionScore({ ...perfect, patienceLeft: 0.5 })).toBe(175)
    expect(calculateMissionScore({ ...perfect, patienceLeft: 0 })).toBe(150)
  })

  it('takes points for each hint', () => {
    expect(calculateMissionScore({ ...perfect, hintsUsed: 2 })).toBe(
      MAX_MISSION_SCORE - 2 * HINT_PENALTY,
    )
  })

  it('never goes below zero', () => {
    expect(calculateMissionScore({ attempts: 50, hintsUsed: 50, patienceLeft: 0 })).toBe(0)
  })
})

describe('calculateDayScore', () => {
  it('sums the missions and takes points for each angry customer', () => {
    expect(calculateDayScore([200, 150], 2)).toBe(350 - 2 * ANGRY_CUSTOMER_PENALTY)
  })

  it('never goes below zero', () => {
    expect(calculateDayScore([10], 5)).toBe(0)
    expect(calculateDayScore([], 0)).toBe(0)
  })
})

describe('calculateStars', () => {
  it.each([
    [4 * MAX_MISSION_SCORE, 3],
    [600, 3],
    [599, 2],
    [440, 2],
    [439, 1],
    [0, 1],
  ])('gives a day of four missions with %i points %i stars', (score, stars) => {
    expect(calculateStars(score, 4)).toBe(stars)
  })

  it('still allows three stars to a slow player who gets everything right', () => {
    const slowScore = calculateMissionScore({ ...perfect, patienceLeft: 0 })

    expect(slowScore).toBeGreaterThan(MISSION_BASE_POINTS)
    expect(calculateStars(slowScore * 4, 4)).toBe(3)
  })
})

describe('calculateAverageRating', () => {
  it('rounds to one decimal place', () => {
    expect(calculateAverageRating([5, 4, 4])).toBe(4.3)
  })

  it('has no average without ratings', () => {
    expect(calculateAverageRating([])).toBeNull()
  })
})
