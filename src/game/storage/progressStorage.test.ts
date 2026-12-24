import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadProgress, saveProgress, type Progress } from './progressStorage'

const STORAGE_KEY = 'chef-sql-progress'
const day1 = { stars: 3, score: 780, averageRating: 4.3 }
const day2 = { stars: 1, score: 200, averageRating: null }

describe('progressStorage', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('loads what was saved', () => {
    const progress: Progress = { 1: day1, 2: day2 }

    saveProgress(progress)

    expect(loadProgress()).toEqual(progress)
  })

  it('starts empty when nothing was saved', () => {
    expect(loadProgress()).toEqual({})
  })

  it.each(['{broken', 'null', '42', '[]', '"text"', '{"1":null}', '{"1":{"stars":"3"}}'])(
    'starts empty with the corrupted data %s',
    (data) => {
      localStorage.setItem(STORAGE_KEY, data)

      expect(loadProgress()).toEqual({})
    },
  )

  it.each([
    { ...day2, stars: 9 },
    { ...day2, stars: 0 },
    { ...day2, score: -5 },
  ])('drops an impossible day and the ones after it: %o', (brokenDay) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ 1: day1, 2: brokenDay, 3: day1 }))

    expect(loadProgress()).toEqual({ 1: day1 })
  })

  it('keeps the day and drops only an impossible rating', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ 1: { ...day1, averageRating: 99 } }))

    expect(loadProgress()).toEqual({ 1: { ...day1, averageRating: null } })
  })

  it('does not crash when the browser blocks the storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(() => saveProgress({ 1: day1 })).not.toThrow()
    expect(loadProgress()).toEqual({})
  })
})
