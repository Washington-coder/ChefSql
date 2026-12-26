import { describe, expect, it } from 'vitest'
import { MOOD_COLORS } from '../art/colors'
import { planQueryAnimation } from './queryAnimation'
import type { SceneEventMap } from './sceneEvents'

type Query = SceneEventMap['queryExecuted']

function plan(query: Partial<Query>) {
  return planQueryAnimation({ command: 'select', sql: '', rows: [], stockChanges: [], ...query })
}

describe('planQueryAnimation', () => {
  it('shows the ingredients that the query found', () => {
    expect(plan({ sql: 'SELECT * FROM geladeira', rows: [[1, 'Alho'], [2, 'Pato']] })).toMatchObject({ found: ['garlic', 'duck'], type: 'fetch' }) // prettier-ignore
  })

  it('keeps only the filtered ingredient, even when the result does not name it', () => {
    const animation = plan({
      sql: "SELECT quantidade FROM geladeira WHERE ingrediente = 'Tomate'",
      rows: [[12]],
    })

    expect(animation).toMatchObject({ type: 'fetch', found: ['tomato'] })
    expect(animation).toHaveProperty('foods.length', 5)
  })

  it('keeps nothing when the result is empty', () => {
    expect(plan({ sql: "SELECT * FROM geladeira WHERE ingrediente = 'Alho'" })).toMatchObject({
      type: 'fetch',
      found: [],
    })
  })

  it.each([
    ['SELECT COUNT(*) FROM clientes', 3, 3],
    ['select sum (numero_pessoas) from clientes', 30, 30],
    ['SELECT AVG(numero_pessoas) FROM clientes', 2.5, null],
    ['SELECT MIN(validade) FROM geladeira', '2026-10-21', null],
  ])('counts with "%s"', (sql, value, total) => {
    expect(plan({ sql, rows: [[value]] })).toEqual({ type: 'count', total })
  })

  it('does not count because of a word inside quotes', () => {
    const sql = "SELECT * FROM geladeira WHERE ingrediente = 'COUNT(*)'"

    expect(plan({ sql })).toMatchObject({ type: 'fetch' })
  })

  it('makes one pile per group, in the color of the status and with a size limit', () => {
    const animation = plan({
      sql: 'SELECT status, COUNT(*) FROM clientes GROUP BY status',
      rows: [
        ['irritado', 3],
        ['outro', 40],
      ],
    })

    expect(animation).toMatchObject({
      type: 'group',
      groups: [{ color: MOOD_COLORS.angry, size: 3 }, { size: 9 }],
    })
  })

  it('joins the dish and the ingredient of the result', () => {
    const rows = [['Pato com laranja', 'Laranja']]

    expect(plan({ command: 'join', rows })).toEqual({
      type: 'join',
      dish: 'duck-with-orange',
      food: 'orange',
    })
    expect(plan({ command: 'join' })).toMatchObject({ type: 'join' })
  })

  it('lists the stock changes that have art', () => {
    const stockChanges = [
      { ingredient: 'Batata', before: 30, after: 80 },
      { ingredient: 'Unicórnio', before: null, after: 1 },
    ]

    expect(plan({ command: 'update', stockChanges })).toEqual({
      type: 'update',
      changes: [{ food: 'potato', before: 30, after: 80 }],
    })
  })
})
