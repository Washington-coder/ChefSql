import { PATIENCE_DURATION_MS } from '../config'
import type { CellValue, GameDatabase } from '../engine/sqlDatabase'
import type { Customer, CustomerStatus } from '../patience/patience'

const STATUS_IN_DATABASE: Record<CustomerStatus, string> = {
  waiting: 'esperando',
  eating: 'comendo',
  angry: 'irritado',
}

const CUSTOMERS_SQL = `
  SELECT id, mesa, numero_pessoas, status,
    (SELECT prato_pedido FROM pedidos WHERE mesa_id = clientes.id ORDER BY id LIMIT 1),
    EXISTS (SELECT 1 FROM pedidos WHERE mesa_id = clientes.id AND prioridade = 'VIP')
  FROM clientes ORDER BY mesa`

export function loadCustomers(database: GameDatabase): Customer[] {
  return runInternalSql(database, CUSTOMERS_SQL).map(
    ([id, table, people, databaseStatus, dish, isVip]) => {
      const status = parseStatus(databaseStatus)
      return {
        id: Number(id),
        table: Number(table),
        people: Number(people),
        dish: dish === null ? null : String(dish),
        isVip: isVip === 1,
        status,
        waitedMs: status === 'angry' ? PATIENCE_DURATION_MS : 0,
        hasLostPatience: false,
        rating: null,
      }
    },
  )
}

/** Mantém a tabela `clientes` igual ao salão, para as consultas do jogador refletirem a cena. */
export function saveCustomerStatus(
  database: GameDatabase,
  customerIds: number[],
  status: CustomerStatus,
): void {
  if (customerIds.length > 0) {
    runInternalSql(
      database,
      `UPDATE clientes SET status = '${STATUS_IN_DATABASE[status]}' WHERE id IN (${customerIds.join()})`,
    )
  }
}

function parseStatus(databaseStatus: CellValue): CustomerStatus {
  const entry = Object.entries(STATUS_IN_DATABASE).find(([, name]) => name === databaseStatus)
  if (entry === undefined) {
    throw new Error(`Unknown customer status "${databaseStatus}"`)
  }
  return entry[0] as CustomerStatus
}

// Um erro aqui é defeito do jogo, não do jogador.
function runInternalSql(database: GameDatabase, sql: string): CellValue[][] {
  const outcome = database.runQuery(sql)
  if (outcome.status === 'error') {
    throw new Error(`Broken internal SQL "${sql}": ${outcome.detail}`)
  }
  return outcome.result.rows
}
