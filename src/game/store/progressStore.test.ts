import { beforeEach, describe, expect, it } from 'vitest'
import { DAY_IDS } from '../levels/dayContent'
import { loadProgress } from '../storage/progressStorage'
import { isDayUnlocked, useProgressStore } from './progressStore'

const record = { stars: 2, score: 500, averageRating: 4 }

describe('progressStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useProgressStore.setState({ progress: {} })
  })

  it('unlocks the days in sequence', () => {
    const getUnlockedDays = () =>
      DAY_IDS.filter((dayId) => isDayUnlocked(useProgressStore.getState().progress, dayId))
    expect(getUnlockedDays()).toEqual([1])

    useProgressStore.getState().recordDay(1, record)
    expect(getUnlockedDays()).toEqual([1, 2])

    useProgressStore.getState().recordDay(2, record)
    expect(getUnlockedDays()).toEqual([1, 2, 3])
  })

  it('keeps the best attempt and saves it', () => {
    const { recordDay } = useProgressStore.getState()
    const best = { stars: 3, score: 700, averageRating: 4.5 }

    recordDay(1, record)
    recordDay(1, best)
    recordDay(1, record)

    expect(useProgressStore.getState().progress).toEqual({ 1: best })
    expect(loadProgress()).toEqual({ 1: best })
  })
})
