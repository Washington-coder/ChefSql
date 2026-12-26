// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PATIENCE_DURATION_MS } from '../config'
import { DAY_CONTENT, DAY_IDS, type DayId } from '../levels/dayContent'
import { sceneEvents } from '../scene/sceneEvents'
import { MAX_MISSION_SCORE } from '../scoring/scoring'
import { getDayResult, getDayScore, useGameStore } from './gameStore'
import { useProgressStore } from './progressStore'

const DAY3_SOLUTIONS = [
  "INSERT INTO geladeira (ingrediente, quantidade, validade, categoria, preco_custo) VALUES ('Brócolis', 20, '2026-11-02', 'vegetais', 7.5)",
  "UPDATE geladeira SET quantidade = quantidade + 50 WHERE ingrediente = 'Batata'",
  "UPDATE geladeira SET quantidade = quantidade - 6 WHERE ingrediente = 'Ovo caipira'",
  "DELETE FROM geladeira WHERE validade < '2026-10-25'",
]

const game = () => useGameStore.getState()

function getSolutions(dayId: DayId): string[] {
  return DAY_CONTENT[dayId].missions.map(({ goal }, index) =>
    goal.type === 'query' ? goal.referenceSql : DAY3_SOLUTIONS[index],
  )
}

function getDatabaseStatus(customerId: number) {
  const table = game().tables.find(({ name }) => name === 'clientes')
  return table?.sampleRows.find(([id]) => id === customerId)?.[2]
}

describe('gameStore', () => {
  beforeEach(() => {
    useProgressStore.setState({ progress: {} })
  })

  afterEach(() => {
    game().leaveDay()
    vi.restoreAllMocks()
  })

  it.each(DAY_IDS)('plays day %i from start to finish', async (dayId) => {
    await game().startDay(dayId)

    for (const sql of getSolutions(dayId)) {
      expect(game().phase).toBe('playing')
      game().submitQuery(sql)
      expect(game().phase).toBe('missionCompleted')
      game().nextMission()
    }

    expect(game().phase).toBe('dayCompleted')
    const result = getDayResult(game())
    expect(result).toMatchObject({
      dayId,
      stars: 3,
      score: 4 * MAX_MISSION_SCORE,
      angryCustomerCount: 0,
    })
    expect(result.missions).toHaveLength(4)
    expect(game().customers.filter(({ dish, status }) => dish && status !== 'eating')).toEqual([])
    expect(useProgressStore.getState().progress[dayId]).toEqual({
      stars: result.stars,
      score: result.score,
      averageRating: result.averageRating,
    })
  })

  it.each(DAY_IDS)('serves at least one table in every mission of day %i', async (dayId) => {
    const servedCounts: number[] = []
    const unsubscribe = sceneEvents.on('missionCompleted', ({ servedCustomerIds }) =>
      servedCounts.push(servedCustomerIds.length),
    )
    await game().startDay(dayId)

    for (const sql of getSolutions(dayId)) {
      game().submitQuery(sql)
      game().nextMission()
    }
    unsubscribe()

    expect(servedCounts).toHaveLength(4)
    expect(Math.min(...servedCounts)).toBeGreaterThan(0)
  })

  it('charges mistakes and hints on the mission score', async () => {
    await game().startDay(1)

    game().submitQuery('SELECT * FROM clientes')
    game().submitQuery('SELEC')
    game().revealHint()
    game().submitQuery('SELECT * FROM geladeira')

    expect(game().completedMissions).toEqual([
      expect.objectContaining({ mistakes: 2, hintsUsed: 1, score: 200 - 40 - 15 }),
    ])
  })

  it('stops giving hints when they run out', async () => {
    await game().startDay(1)

    for (let click = 0; click < 10; click += 1) {
      game().revealHint()
    }

    expect(game().hintsUsed).toBe(DAY_CONTENT[1].missions[0].hints.length)
  })

  it('does not count looking at the data as a mistake in a mission that changes it', async () => {
    const onFailure = vi.fn()
    const unsubscribe = sceneEvents.on('queryFailed', onFailure)
    await game().startDay(3)

    game().submitQuery('SELECT * FROM geladeira')
    expect(game().mistakes).toBe(0)
    expect(onFailure).not.toHaveBeenCalled()

    game().submitQuery('DELETE FROM geladeira')
    unsubscribe()
    expect(game().mistakes).toBe(1)
    expect(onFailure).toHaveBeenCalledOnce()
  })

  it('points to the row that the player changed', async () => {
    await game().startDay(3)

    game().submitQuery(DAY3_SOLUTIONS[0])

    expect(game().tableChange).toEqual({ table: 'geladeira', rowIndexes: [14] })
  })

  it('tells the scene which command ran and who gets the food', async () => {
    const events: unknown[] = []
    const unsubscribes = [
      sceneEvents.on('queryExecuted', (payload) => events.push(payload)),
      sceneEvents.on('missionCompleted', (payload) => events.push(payload)),
    ]
    await game().startDay(1)

    game().submitQuery('SELECT * FROM geladeira')
    unsubscribes.forEach((unsubscribe) => unsubscribe())

    expect(events).toEqual([
      expect.objectContaining({
        command: 'select',
        sql: 'SELECT * FROM geladeira',
        stockChanges: [],
      }),
      { servedCustomerIds: [3] },
    ])
    expect(events[0]).toHaveProperty('rows.0.1', 'Frango')
    expect(getDatabaseStatus(3)).toBe('comendo')
  })

  it('tells the scene what changed in the stock, but only when the answer is right', async () => {
    const onQuery = vi.fn()
    const unsubscribe = sceneEvents.on('queryExecuted', onQuery)
    await game().startDay(3)

    game().submitQuery('DELETE FROM geladeira')
    game().submitQuery(DAY3_SOLUTIONS[0])
    unsubscribe()

    expect(onQuery.mock.calls).toMatchObject([
      [{ command: 'delete', stockChanges: [] }],
      [
        {
          command: 'insert',
          stockChanges: [{ ingredient: 'Brócolis', before: null, after: 20 }],
        },
      ],
    ])
  })

  it('turns waiting customers angry in the database and takes points from the day', async () => {
    await game().startDay(1)
    expect(getDatabaseStatus(1)).toBe('esperando')

    game().waitCustomers(PATIENCE_DURATION_MS)

    expect(getDatabaseStatus(1)).toBe('irritado')
    game().submitQuery('SELECT * FROM geladeira')
    // 150 da missão sem bônus de velocidade, menos 20 por cada uma das 3 mesas.
    expect(getDayScore(game())).toBe(90)
  })

  it('accepts the current count of angry tables, even after more get angry', async () => {
    await game().startDay(2)
    game().waitCustomers(PATIENCE_DURATION_MS)

    game().submitQuery("SELECT COUNT(*) FROM clientes WHERE status = 'irritado'")

    expect(game().evaluation).toMatchObject({
      isCorrect: true,
      outcome: { result: { rows: [[8]] } },
    })
  })

  it('stops the clock and the editor while paused', async () => {
    await game().startDay(1)
    const { customers } = game()

    game().pauseGame()
    game().waitCustomers(PATIENCE_DURATION_MS)
    game().submitQuery('SELECT * FROM geladeira')
    game().revealHint()

    expect(game()).toMatchObject({ phase: 'paused', customers, evaluation: null, hintsUsed: 0 })
    game().resumeGame()
    expect(game().phase).toBe('playing')
  })

  it('stops the clock between missions', async () => {
    await game().startDay(1)
    game().submitQuery('SELECT * FROM geladeira')
    const { customers } = game()

    game().waitCustomers(PATIENCE_DURATION_MS)

    expect(game().customers).toBe(customers)
  })

  it('keeps the history without repetition, from newest to oldest', async () => {
    await game().startDay(1)

    game().submitQuery('SELECT 1')
    game().submitQuery('SELECT 2')
    game().submitQuery('SELECT 1')
    game().submitQuery('   ')

    expect(game().history).toEqual(['SELECT 1', 'SELECT 2'])
  })

  it('ignores a day that finishes loading after the player chose another one', async () => {
    const firstLoad = game().startDay(1)
    const secondLoad = game().startDay(2)
    await Promise.all([firstLoad, secondLoad])

    expect(game().dayId).toBe(2)
    expect(game().customers).toHaveLength(12)
  })

  it('forgets the finished day when the player leaves', async () => {
    await game().startDay(1)
    for (const sql of getSolutions(1)) {
      game().submitQuery(sql)
      game().nextMission()
    }

    game().leaveDay()

    expect(game()).toMatchObject({ phase: 'loading', completedMissions: [] })
  })
})
