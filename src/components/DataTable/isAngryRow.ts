import type { CellValue } from '../../game/engine/sqlDatabase'

/** A linha de um cliente irritado fica vermelha em qualquer tabela que mostre o status dele. */
export function isAngryRow(columns: string[], row: CellValue[]): boolean {
  return row[columns.indexOf('status')] === 'irritado'
}
