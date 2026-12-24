import { describe, expect, it } from 'vitest'
import type { CellValue, TableOverview } from '../engine/sqlDatabase'
import { findTableChange } from './tableChanges'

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
