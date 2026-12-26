import type { TableOverview } from '../engine/sqlDatabase'
import type { StockChange } from '../scene/sceneEvents'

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

const STOCK_TABLE = 'geladeira'

/** Compara a geladeira antes e depois do comando, para a cena mostrar o que entrou e o que saiu. */
export function findStockChanges(before: TableOverview[], after: TableOverview[]): StockChange[] {
  const previousStock = readStock(before)
  const currentStock = readStock(after)
  return [...new Set([...previousStock.keys(), ...currentStock.keys()])]
    .map((ingredient) => ({
      ingredient,
      before: previousStock.get(ingredient) ?? null,
      after: currentStock.get(ingredient) ?? null,
    }))
    .filter((change) => change.before !== change.after)
}

function readStock(tables: TableOverview[]): Map<string, number> {
  const table = tables.find(({ name }) => name === STOCK_TABLE)
  if (table === undefined) {
    return new Map()
  }
  const nameIndex = table.columns.indexOf('ingrediente')
  const quantityIndex = table.columns.indexOf('quantidade')
  return new Map(
    table.sampleRows.map((row) => [String(row[nameIndex]), Number(row[quantityIndex])]),
  )
}
