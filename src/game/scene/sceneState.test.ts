// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createGameDatabase } from '../engine/sqlDatabase'
import { DAY3_MISSIONS } from '../levels/day3/missions'
import { DAY_CONTENT, DAY_IDS } from '../levels/dayContent'
import { findIngredientSprite } from './ingredientSprites'
import { createSceneState, createTable, getTableX } from './sceneState'

async function readDay3Foods(sql: string) {
  const database = await createGameDatabase(DAY_CONTENT[3].seedSql)
  const outcome = database.runQuery(sql)
  database.close()
  if (outcome.status !== 'success') {
    throw new Error(outcome.message)
  }
  return outcome.result.rows.map(([name]) => findIngredientSprite(String(name))).sort()
}

describe('scene of the stock day', () => {
  const { stock } = createSceneState(3, [], false)

  it('shows on the shelves what the fridge table has', async () => {
    const foods = await readDay3Foods('SELECT ingrediente FROM geladeira')

    expect(stock.map(({ food }) => food).sort()).toEqual(foods)
  })

  it('marks as spoiled only what the last mission throws away', async () => {
    expect(DAY3_MISSIONS.at(-1)?.objective).toContain('venceu antes de hoje')
    const foods = await readDay3Foods(
      "SELECT ingrediente FROM geladeira WHERE validade < '2026-10-25'",
    )

    const spoiled = stock.filter(({ isSpoiled }) => isSpoiled).map(({ food }) => food)
    expect(spoiled.sort()).toEqual(foods)
  })
})

describe('createTable', () => {
  it('does not repeat the same pair of customers in the tables of one mission', () => {
    const pairs = Array.from({ length: 12 }, (_, index) => {
      const { guests } = createTable(
        {
          customerId: index + 1,
          table: index + 1,
          people: 2,
          mood: 'calm',
          patienceLeft: 1,
          dish: null,
          isVip: false,
          rating: null,
        },
        0,
      )
      return guests.map(({ look }) => look).join('+')
    })

    expect(new Set(pairs.slice(0, 8)).size).toBe(8)
    expect(new Set([pairs[2], pairs[6], pairs[10], pairs[0]]).size).toBe(4)
  })
})

describe('getTableX', () => {
  it.each(DAY_IDS)('has a different place for each table of day %i', (dayId) => {
    const { seatCount } = DAY_CONTENT[dayId]
    const places = Array.from({ length: seatCount }, (_, seat) => getTableX(dayId, seat))

    expect(places.every(Number.isFinite)).toBe(true)
    expect(new Set(places).size).toBe(seatCount)
  })
})
