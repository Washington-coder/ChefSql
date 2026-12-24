import type { CellValue, GameDatabase, QueryResult, SqlOutcome } from './sqlDatabase'

export interface StateAssertion {
  sql: string
  expectedRows: CellValue[][]
}

export type MissionGoal =
  | { type: 'query'; referenceSql: string; isOrderRelevant: boolean }
  | { type: 'mutation'; assertions: StateAssertion[] }

export type FailureReason =
  'sql_error' | 'wrong_command' | 'wrong_columns' | 'wrong_rows' | 'wrong_order' | 'wrong_state'

export type EvaluationResult =
  | { isCorrect: true; message: string; outcome: SqlOutcome }
  | { isCorrect: false; reason: FailureReason; message: string; outcome: SqlOutcome }

const SUCCESS_MESSAGE = 'Pedido pronto! A cozinha agradece.'

export function evaluateQuery(
  database: GameDatabase,
  sql: string,
  goal: MissionGoal,
): EvaluationResult {
  return goal.type === 'query'
    ? evaluateSelect(database, sql, goal.referenceSql, goal.isOrderRelevant)
    : evaluateMutation(database, sql, goal.assertions)
}

function evaluateSelect(
  database: GameDatabase,
  sql: string,
  referenceSql: string,
  isOrderRelevant: boolean,
): EvaluationResult {
  // Uma missão de consulta nunca altera o banco, mesmo que o jogador envie um DELETE.
  const { outcome } = database.attemptQuery(sql, () => false)
  if (outcome.status === 'error') {
    return { isCorrect: false, reason: 'sql_error', message: outcome.message, outcome }
  }
  if (outcome.result.columns.length === 0) {
    return {
      isCorrect: false,
      reason: 'wrong_command',
      message: 'Este pedido é uma consulta: responda com um SELECT. Nada mudou no banco.',
      outcome,
    }
  }

  const expected = runMissionSql(database, referenceSql)
  const mismatch = findMismatch(outcome.result, expected, isOrderRelevant)
  return mismatch === null
    ? { isCorrect: true, message: SUCCESS_MESSAGE, outcome }
    : { isCorrect: false, ...mismatch, outcome }
}

function evaluateMutation(
  database: GameDatabase,
  sql: string,
  assertions: StateAssertion[],
): EvaluationResult {
  // Só uma alteração correta permanece. Se a errada ficasse, a missão poderia se tornar impossível.
  const { outcome, wereChangesKept } = database.attemptQuery(sql, () =>
    assertions.every((assertion) =>
      hasSameRows(runMissionSql(database, assertion.sql).rows, assertion.expectedRows),
    ),
  )

  if (outcome.status === 'error') {
    return { isCorrect: false, reason: 'sql_error', message: outcome.message, outcome }
  }
  if (wereChangesKept) {
    return { isCorrect: true, message: SUCCESS_MESSAGE, outcome }
  }
  if (outcome.result.columns.length > 0) {
    return {
      isCorrect: false,
      reason: 'wrong_command',
      message: 'Este pedido muda o banco: use INSERT, UPDATE ou DELETE.',
      outcome,
    }
  }
  return {
    isCorrect: false,
    reason: 'wrong_state',
    message:
      'O banco não ficou como o pedido queria. Desfizemos a alteração para você tentar de novo.',
    outcome,
  }
}

// Um erro aqui é defeito da missão, não do jogador, por isso não vira mensagem amigável.
function runMissionSql(database: GameDatabase, sql: string): QueryResult {
  const outcome = database.runQuery(sql)
  if (outcome.status === 'error') {
    throw new Error(`Broken mission SQL "${sql}": ${outcome.detail}`)
  }
  return outcome.result
}

function findMismatch(
  actual: QueryResult,
  expected: QueryResult,
  isOrderRelevant: boolean,
): { reason: FailureReason; message: string } | null {
  if (actual.columns.length !== expected.columns.length) {
    return {
      reason: 'wrong_columns',
      message: `Sua consulta trouxe ${formatCount(actual.columns.length, 'coluna')}, mas o pedido precisa de ${expected.columns.length}. Confira o que vem depois do SELECT.`,
    }
  }
  if (actual.rowCount !== expected.rowCount) {
    return {
      reason: 'wrong_rows',
      message: `Sua consulta trouxe ${formatCount(actual.rowCount, 'linha')}, mas o pedido precisa de ${expected.rowCount}. Confira os filtros.`,
    }
  }

  const actualRows = alignColumns(actual, expected.columns)
  if (!hasSameRows(actualRows, expected.rows)) {
    return {
      reason: 'wrong_rows',
      message: 'A quantidade de linhas está certa, mas os dados não. Confira colunas e filtros.',
    }
  }
  if (isOrderRelevant && JSON.stringify(actualRows) !== JSON.stringify(expected.rows)) {
    return {
      reason: 'wrong_order',
      message: 'Os dados estão certos, mas fora de ordem. Confira o ORDER BY.',
    }
  }
  return null
}

// Se os nomes forem os mesmos, a ordem das colunas não importa. Se o jogador usou outros
// apelidos (COUNT(*) AS total), não há como casar pelo nome, e vale a posição.
function alignColumns({ columns, rows }: QueryResult, expectedColumns: string[]): CellValue[][] {
  const names = columns.map((column) => column.toLowerCase())
  const positions = expectedColumns.map((column) => names.indexOf(column.toLowerCase()))
  const hasSameNames = !positions.includes(-1) && new Set(positions).size === columns.length

  return hasSameNames ? rows.map((row) => positions.map((position) => row[position])) : rows
}

function hasSameRows(actual: CellValue[][], expected: CellValue[][]): boolean {
  return serializeUnordered(actual) === serializeUnordered(expected)
}

function serializeUnordered(rows: CellValue[][]): string {
  return JSON.stringify(rows.map((row) => JSON.stringify(row)).sort())
}

function formatCount(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}
