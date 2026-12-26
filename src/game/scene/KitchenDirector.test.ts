// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { KitchenDirector } from './KitchenDirector'
import { PixelPainter } from './PixelPainter'
import type { SceneEventMap, SceneTable } from './sceneEvents'
import { WAITER_START_X } from './sceneLayout'

type Query = SceneEventMap['queryExecuted']

const FRAME_SECONDS = 1 / 30

function buildTable(customerId: number, details: Partial<SceneTable> = {}): SceneTable {
  return {
    customerId,
    table: customerId,
    people: 2,
    mood: 'calm',
    patienceLeft: 1,
    dish: 'Salada caprese',
    isVip: false,
    rating: null,
    ...details,
  }
}

function buildQuery(details: Partial<Query>): Query {
  return { command: 'select', sql: 'SELECT 1', rows: [], stockChanges: [], ...details }
}

/** Avança quadro a quadro, dando tempo para as promessas das coreografias seguirem. */
async function play(director: KitchenDirector, seconds: number) {
  for (let time = 0; time < seconds; time += FRAME_SECONDS) {
    director.advance(FRAME_SECONDS)
    await new Promise((resolve) => setImmediate(resolve))
  }
}

async function playUntil(director: KitchenDirector, isDone: () => boolean) {
  for (let second = 0; second < 30 && !isDone(); second += 0.1) {
    await play(director, 0.1)
  }
  expect(isDone()).toBe(true)
}

describe('KitchenDirector', () => {
  it('brings tables in and leaves them at full size', async () => {
    const director = new KitchenDirector(2, [buildTable(1), buildTable(2)], false)
    expect(director.state.tables.map(({ scale }) => scale)).toEqual([0, 0])

    await play(director, 2)

    expect(director.state.entrance).toBe(1)
    expect(director.state.tables.map(({ scale }) => scale)).toEqual([1, 1])
  })

  it('only shows a table eating when the waiter arrives with the dish', async () => {
    const director = new KitchenDirector(2, [buildTable(1), buildTable(2)], false)
    const servedTables = [buildTable(1), buildTable(2, { mood: 'eating', rating: 5 })]

    director.playSuccess([2])
    director.syncTables(servedTables)
    await playUntil(director, () => director.state.waiter.dish === 'caprese-salad')
    expect(director.state.tables[1]).toMatchObject({ plate: null, data: { mood: 'calm' } })

    await playUntil(director, () => director.state.tables[1].plate === 'caprese-salad')
    expect(director.state.tables[1].data.mood).toBe('eating')
    expect(director.state.waiter.dish).toBeNull()

    await play(director, 5)
    expect(director.state.waiter.x).toBe(WAITER_START_X)
    expect(director.state.tables[1].ratingScale).toBe(1)
    expect(director.state.items).toEqual([])
  })

  it('serves every table of the mission', async () => {
    const director = new KitchenDirector(2, [buildTable(1), buildTable(2)], false)

    director.playSuccess([1, 2])
    director.syncTables([buildTable(1, { mood: 'eating' }), buildTable(2, { mood: 'eating' })])

    await playUntil(director, () => director.state.tables.every(({ plate }) => plate !== null))
  })

  it('cancels the delivery when another customer takes the seat', async () => {
    const director = new KitchenDirector(2, [buildTable(1)], false)
    director.playSuccess([1])
    director.syncTables([buildTable(1, { mood: 'eating' })])
    await playUntil(director, () => director.state.waiter.x > WAITER_START_X + 5)

    director.syncTables([buildTable(3)])
    await play(director, 5)

    expect(director.state.waiter).toMatchObject({ x: WAITER_START_X, dish: null })
    expect(director.state.items).toEqual([])
    expect(director.state.tables).toMatchObject([{ customerId: 3, plate: null, scale: 1 }])
  })

  it('can deliver again after a cancelled delivery', async () => {
    const director = new KitchenDirector(2, [buildTable(1)], false)
    director.playSuccess([1])
    await playUntil(director, () => director.state.waiter.dish !== null)
    director.syncTables([buildTable(3)])

    director.playSuccess([3])
    director.syncTables([buildTable(3, { mood: 'eating' })])

    await playUntil(director, () => director.state.tables[0].plate !== null)
  })

  it.each<Partial<Query>>([
    { sql: 'SELECT * FROM geladeira', rows: [['Alho'], ['Tomate']] },
    { sql: "SELECT quantidade FROM geladeira WHERE ingrediente = 'Tomate'", rows: [[1]] },
    { sql: 'SELECT COUNT(*) FROM clientes', rows: [[12]] },
    { sql: 'SELECT status, COUNT(*) FROM clientes GROUP BY status', rows: [['comendo', 4]] },
    { command: 'join', rows: [['Salada caprese', 'Tomate']] },
    { command: 'insert' },
    { command: 'update' },
    { command: 'delete' },
  ])('leaves the kitchen as it was after %o', async (query) => {
    const director = new KitchenDirector(1, [buildTable(1)], false)
    await play(director, 2)
    const { chef, fridgeOpening, binLift } = structuredClone(director.state)

    director.playCommand(buildQuery(query))
    await play(director, 0.7)
    expect(director.state.chef).not.toEqual(chef)
    await play(director, 9)

    expect(director.state.items).toEqual([])
    expect(director.state.tag.scale).toBe(0)
    expect(director.state.fridgeOpening).toBeCloseTo(fridgeOpening)
    expect(director.state.binLift).toBeCloseTo(binLift)
    for (const [name, value] of Object.entries(chef)) {
      expect(director.state.chef, name).toHaveProperty(name, value)
    }
  })

  it('keeps reacting after commands and mistakes sent in a row', async () => {
    const director = new KitchenDirector(1, [buildTable(1)], false)
    for (let attempt = 0; attempt < 6; attempt += 1) {
      director.playCommand(buildQuery({ sql: 'SELECT COUNT(*) FROM clientes', rows: [[attempt]] }))
      director.playFailure()
      await play(director, 0.35)
    }

    director.playSuccess([1])
    director.syncTables([buildTable(1, { mood: 'eating' })])

    await playUntil(director, () => director.state.tables[0].plate !== null)
  })

  it('keeps on the shelves what the player changed in the stock', async () => {
    const director = new KitchenDirector(3, [], false)
    const findFood = (name: string) => director.state.stock.find(({ food }) => food === name)

    director.playCommand(
      buildQuery({
        command: 'insert',
        stockChanges: [{ ingredient: 'Brócolis', before: null, after: 20 }],
      }),
    )
    await playUntil(director, () => findFood('broccoli') !== undefined)
    await play(director, 3)

    director.playCommand(
      buildQuery({
        command: 'update',
        stockChanges: [{ ingredient: 'Batata', before: 30, after: 80 }],
      }),
    )
    await play(director, 4)
    expect(findFood('potato')?.fill).toBeCloseTo(2)

    director.playCommand(
      buildQuery({
        command: 'delete',
        stockChanges: [{ ingredient: 'Alface', before: 5, after: null }],
      }),
    )
    await play(director, 4)
    expect(findFood('lettuce')).toBeUndefined()
    expect(findFood('fish')).toBeDefined()
  })

  describe('when the player prefers less motion', () => {
    it('shows the final state right away', () => {
      const director = new KitchenDirector(2, [buildTable(1)], true)

      director.playSuccess([1])
      director.syncTables([buildTable(1, { mood: 'eating', rating: 4 })])

      expect(director.state.tables[0]).toMatchObject({
        plate: 'caprese-salad',
        ratingScale: 1,
        scale: 1,
      })
      expect(director.state.waiter.x).toBe(WAITER_START_X)
    })

    it('still updates the shelves', () => {
      const director = new KitchenDirector(3, [], true)

      director.playCommand(
        buildQuery({
          command: 'delete',
          stockChanges: [{ ingredient: 'Alface', before: 5, after: null }],
        }),
      )

      expect(director.state.stock.some(({ food }) => food === 'lettuce')).toBe(false)
    })
  })

  it.each([1, 2, 3, 4])('draws day %i covering the whole width of a wide screen', (day) => {
    const fillRect = vi.fn<ConstructorParameters<typeof PixelPainter>[0]>()
    const director = new KitchenDirector(day, day === 3 ? [] : [buildTable(1)], true)

    director.draw(new PixelPainter(fillRect, 2), 500)

    expect(fillRect.mock.calls[0].slice(0, 4)).toEqual([0, 0, 1000, 216])
    expect(fillRect.mock.calls.flat().filter((value) => Number.isNaN(value))).toEqual([])
  })
})
