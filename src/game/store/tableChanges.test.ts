import { describe, expect, it } from 'vitest'
import type { CellValue, TableOverview } from '../engine/sqlDatabase'
import { findStockChanges, findTableChange } from './tableChanges'

function buildTables(fridgeRows: CellValue[][]): TableOverview[] {
  return [
    { name: 'clientes', columns: ['id'], rowCount: 1, sampleRows: [[1]] },
    {
      name: 'geladeira',
      columns: ['id', 'quantidade'],
      rowCount: fridgeRows.length,
      sampleRows: fridgeRows,
    },
  ]
}

const before = buildTables([
  [1, 10],
  [2, 20],
])

describe('findTableChange', () => {
  it.each([
    ['an inserted row', buildTables([[1, 10], [2, 20], [3, 30]]), [2]], // prettier-ignore
    ['an updated row', buildTables([[1, 15], [2, 20]]), [0]], // prettier-ignore
    ['a removed row', buildTables([[2, 20]]), []],
  ])('finds %s', (_, after, rowIndexes) => {
    expect(findTableChange(before, after)).toEqual({ table: 'geladeira', rowIndexes })
  })

  it('finds nothing when the tables are the same', () => {
    expect(findTableChange(before, before)).toBeNull()
  })
})

describe('findStockChanges', () => {
  function buildStock(sampleRows: CellValue[][]): TableOverview[] {
    const columns = ['ingrediente', 'quantidade']
    return [{ name: 'geladeira', columns, rowCount: sampleRows.length, sampleRows }]
  }

  it('lists what came in, changed and went out', () => {
    const previous = buildStock([['Alho', 1], ['Batata', 30], ['Alface', 5]]) // prettier-ignore
    const current = buildStock([['Alho', 1], ['Batata', 80], ['Brócolis', 20]]) // prettier-ignore

    expect(findStockChanges(previous, current)).toEqual([
      { ingredient: 'Batata', before: 30, after: 80 },
      { ingredient: 'Alface', before: 5, after: null },
      { ingredient: 'Brócolis', before: null, after: 20 },
    ])
  })

  it('finds nothing without the fridge table', () => {
    expect(findStockChanges([], [])).toEqual([])
  })
})
