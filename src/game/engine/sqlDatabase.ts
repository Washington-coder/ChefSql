import initSqlJs, { type SqlJsStatic } from 'sql.js'
import sqlWasmUrl from './sql-wasm.wasm?url'
import schemaSql from '../levels/schema.sql?raw'
import { findBlockedCommand } from './queryGuard'
import { toFriendlySqlError, type SqlErrorCode } from './sqlErrors'

export const MAX_RESULT_ROWS = 200

export type CellValue = string | number | null

// Em INSERT, UPDATE e DELETE não há colunas, e rowCount é o número de linhas afetadas.
export interface QueryResult {
  columns: string[]
  rows: CellValue[][]
  rowCount: number
  truncated: boolean
}

export type SqlOutcome =
  | { status: 'success'; result: QueryResult }
  | { status: 'error'; code: SqlErrorCode; message: string; detail: string }

export interface TableOverview {
  name: string
  columns: string[]
  rowCount: number
  sampleRows: CellValue[][]
}

export interface QueryAttempt {
  outcome: SqlOutcome
  wereChangesKept: boolean
}

export interface GameDatabase {
  runQuery: (sql: string) => SqlOutcome
  attemptQuery: (sql: string, shouldKeepChanges: () => boolean) => QueryAttempt
  getTableOverviews: (sampleLimit?: number) => TableOverview[]
  close: () => void
}

const isNodeEnvironment = typeof window === 'undefined'

let sqlJsPromise: Promise<SqlJsStatic> | null = null

function loadSqlJs(): Promise<SqlJsStatic> {
  // No navegador o Vite serve o .wasm como asset (?url). No Node (testes),
  // o sql.js resolve o .wasm a partir do próprio diretório do módulo.
  sqlJsPromise ??= initSqlJs(isNodeEnvironment ? {} : { locateFile: () => sqlWasmUrl })
  return sqlJsPromise
}

function normalizeCell(value: string | number | Uint8Array | null): CellValue {
  if (value instanceof Uint8Array) {
    return new TextDecoder().decode(value)
  }
  return value
}

export function createGameDatabase(seedSql: string): Promise<GameDatabase> {
  return loadSqlJs().then((SQL) => {
    const db = new SQL.Database()
    db.run(schemaSql)
    db.run(seedSql)
    db.run('PRAGMA foreign_keys = ON')

    // O SQLite aceita recursão mesmo sem a palavra RECURSIVE. O plano de execução sempre a revela.
    function hasRecursiveStep(sql: string): boolean {
      const statements = Array.from(db.iterateStatements(sql), (statement) => statement.getSQL())
      return statements.some((statement) => {
        const plan = db.exec(`EXPLAIN QUERY PLAN ${statement}`)
        return plan[0]?.values.some((row) => row[3] === 'RECURSIVE STEP') ?? false
      })
    }

    // Não usa db.exec porque ele descarta consultas sem linhas, que ficariam iguais a uma alteração.
    function executeStatements(sql: string): QueryResult {
      let columns: string[] = []
      let rows: CellValue[][] = []
      let affectedRows = 0

      for (const statement of db.iterateStatements(sql)) {
        columns = statement.getColumnNames()
        rows = []
        while (statement.step()) {
          rows.push(statement.get().map(normalizeCell))
        }
        if (columns.length === 0) {
          affectedRows += db.getRowsModified()
        }
      }

      return {
        columns,
        rows: rows.slice(0, MAX_RESULT_ROWS),
        rowCount: columns.length === 0 ? affectedRows : rows.length,
        truncated: rows.length > MAX_RESULT_ROWS,
      }
    }

    function runQuery(sql: string): SqlOutcome {
      if (sql.trim().length === 0) {
        return {
          status: 'error',
          code: 'empty',
          message: 'Digite um comando SQL antes de confirmar.',
          detail: '',
        }
      }

      const blockedCommand = findBlockedCommand(sql)
      if (blockedCommand !== null) {
        return {
          status: 'error',
          code: 'blocked_command',
          message:
            'Comandos de estrutura (CREATE, DROP, ALTER, PRAGMA...) estão bloqueados: o cardápio da cozinha já está montado.',
          detail: `Comando "${blockedCommand}" não é permitido.`,
        }
      }

      try {
        if (/\bWITH\b/i.test(sql) && hasRecursiveStep(sql)) {
          return {
            status: 'error',
            code: 'heavy_query',
            message:
              'Essa consulta é pesada demais para a nossa cozinha. Tente uma versão mais enxuta, com filtros ou LIMIT.',
            detail: 'Consultas recursivas (WITH RECURSIVE) não são permitidas.',
          }
        }

        return { status: 'success', result: executeStatements(sql) }
      } catch (error) {
        const friendly = toFriendlySqlError(error)
        return {
          status: 'error',
          code: friendly.code,
          message: friendly.message,
          detail: friendly.detail,
        }
      }
    }

    // Executa o SQL e desfaz as alterações, a menos que shouldKeepChanges aprove o novo estado.
    function attemptQuery(sql: string, shouldKeepChanges: () => boolean): QueryAttempt {
      let wereChangesKept = false
      db.run('BEGIN')
      try {
        const outcome = runQuery(sql)
        wereChangesKept = outcome.status === 'success' && shouldKeepChanges()
        return { outcome, wereChangesKept }
      } finally {
        if (wereChangesKept) {
          db.run('COMMIT')
        } else {
          rollback()
        }
      }
    }

    function rollback() {
      try {
        db.run('ROLLBACK')
      } catch {
        // Um "INSERT OR ROLLBACK" do jogador que falha já encerra a transação por conta própria.
      }
    }

    function getTableOverviews(sampleLimit = 5): TableOverview[] {
      const tableResults = db.exec(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      )
      const tableNames = tableResults[0]?.values.map((row) => String(row[0])) ?? []

      return tableNames.map((name) => {
        const infoResults = db.exec(`PRAGMA table_info("${name}")`)
        const columns = infoResults[0]?.values.map((row) => String(row[1])) ?? []

        const countResults = db.exec(`SELECT COUNT(*) FROM "${name}"`)
        const rowCount = Number(countResults[0]?.values[0]?.[0] ?? 0)

        const previewResults = db.exec(`SELECT * FROM "${name}" LIMIT ${sampleLimit}`)
        const sampleRows = previewResults[0]?.values.map((row) => row.map(normalizeCell)) ?? []

        return { name, columns, rowCount, sampleRows }
      })
    }

    return {
      runQuery,
      attemptQuery,
      getTableOverviews,
      close: () => db.close(),
    }
  })
}
