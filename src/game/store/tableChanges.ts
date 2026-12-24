import type { TableOverview } from '../engine/sqlDatabase'

export interface TableChange {
  table: string
  /** Posições das linhas novas ou alteradas. Vazio quando só houve remoções. */
  rowIndexes: number[]
}

/** Encontra a primeira tabela que mudou, para mostrar ao jogador o efeito do comando dele. */
export function findTableChange(
  before: TableOverview[],
  after: TableOverview[],
): TableChange | null {
  for (const table of after) {
    const previous = before.find(({ name }) => name === table.name)
    const previousRows = new Set(previous?.sampleRows.map((row) => JSON.stringify(row)))
    const rowIndexes = table.sampleRows.flatMap((row, index) =>
      previousRows.has(JSON.stringify(row)) ? [] : [index],
    )
    if (rowIndexes.length > 0 || previous?.rowCount !== table.rowCount) {
      return { table: table.name, rowIndexes }
    }
  }
  return null
}
