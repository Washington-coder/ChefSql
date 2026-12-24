// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DAY_CONTENT } from '../levels/dayContent'
import { evaluateQuery, type MissionGoal } from './evaluator'
import { createGameDatabase, type CellValue, type GameDatabase } from './sqlDatabase'

let database: GameDatabase

function selectRows(sql: string): CellValue[][] {
  const outcome = database.runQuery(sql)
  if (outcome.status === 'error') {
    throw new Error(outcome.detail)
  }
  return outcome.result.rows
}

afterEach(() => {
  database.close()
})

describe('evaluateQuery for query missions', () => {
  const vegetables: MissionGoal = {
    type: 'query',
    referenceSql: "SELECT ingrediente, quantidade FROM geladeira WHERE categoria = 'vegetais'",
    isOrderRelevant: false,
  }
  const mostExpensive: MissionGoal = {
    type: 'query',
    referenceSql: 'SELECT ingrediente FROM geladeira ORDER BY preco_custo DESC LIMIT 3',
    isOrderRelevant: true,
  }
  const rowCount: MissionGoal = {
    type: 'query',
    referenceSql: 'SELECT COUNT(*) AS total FROM geladeira',
    isOrderRelevant: false,
  }

  beforeEach(async () => {
    database = await createGameDatabase(DAY_CONTENT[1].seedSql)
  })

  it('accepts the reference query and returns its result', () => {
    const evaluation = evaluateQuery(database, mostExpensive.referenceSql, mostExpensive)

    expect(evaluation).toMatchObject({
      isCorrect: true,
      outcome: { status: 'success', result: { rows: [['Açafrão'], ['Picanha'], ['Camarão']] } },
    })
  })

  it('accepts a different query that reaches the same result', () => {
    const sql =
      "SELECT ingrediente, quantidade FROM geladeira WHERE categoria NOT IN ('carnes', 'temperos')"

    expect(evaluateQuery(database, sql, vegetables).isCorrect).toBe(true)
  })

  it.each([
    ['another alias', 'SELECT COUNT(id) AS quantos FROM geladeira'],
    ['no alias', 'select count(*) from geladeira'],
  ])('accepts %s for the column', (_, sql) => {
    expect(evaluateQuery(database, sql, rowCount).isCorrect).toBe(true)
  })

  it('accepts the same columns in another order and letter case', () => {
    const sql =
      "SELECT quantidade AS QUANTIDADE, ingrediente FROM geladeira WHERE categoria = 'vegetais'"

    expect(evaluateQuery(database, sql, vegetables).isCorrect).toBe(true)
  })

  it('ignores the row order when the mission does not ask for it', () => {
    const sql =
      "SELECT ingrediente, quantidade FROM geladeira WHERE categoria = 'vegetais' ORDER BY quantidade DESC"

    expect(evaluateQuery(database, sql, vegetables).isCorrect).toBe(true)
  })

  it('rejects the right rows in the wrong order when the mission asks for an order', () => {
    const sql =
      "SELECT ingrediente FROM geladeira WHERE ingrediente IN ('Açafrão', 'Picanha', 'Camarão') ORDER BY preco_custo"

    const evaluation = evaluateQuery(database, sql, mostExpensive)

    expect(evaluation).toMatchObject({ isCorrect: false, reason: 'wrong_order' })
    expect(evaluation.message).toContain('ORDER BY')
  })

  it('reports how many rows were returned and expected', () => {
    const evaluation = evaluateQuery(
      database,
      'SELECT ingrediente, quantidade FROM geladeira',
      vegetables,
    )

    expect(evaluation).toMatchObject({ isCorrect: false, reason: 'wrong_rows' })
    expect(evaluation.message).toContain('12 linhas')
    expect(evaluation.message).toContain('5')
  })

  it('rejects the right number of rows with the wrong data', () => {
    const sql = 'SELECT ingrediente FROM geladeira ORDER BY preco_custo LIMIT 3'

    expect(evaluateQuery(database, sql, mostExpensive)).toMatchObject({
      isCorrect: false,
      reason: 'wrong_rows',
    })
  })

  it('does not mistake repeated rows for the expected ones', () => {
    const sql =
      "SELECT 'Alface' AS ingrediente, 10 AS quantidade FROM geladeira WHERE categoria = 'vegetais'"

    expect(evaluateQuery(database, sql, vegetables)).toMatchObject({ reason: 'wrong_rows' })
  })

  it('does not mistake a number for the same number written as text', () => {
    expect(evaluateQuery(database, "SELECT '12' AS total", rowCount)).toMatchObject({
      reason: 'wrong_rows',
    })
  })

  it('rejects missing or extra columns', () => {
    const evaluation = evaluateQuery(
      database,
      "SELECT * FROM geladeira WHERE categoria = 'vegetais'",
      vegetables,
    )

    expect(evaluation).toMatchObject({ isCorrect: false, reason: 'wrong_columns' })
    expect(evaluation.message).toContain('6 colunas')
  })

  it('rejects a query that finds nothing', () => {
    const sql = 'SELECT ingrediente, quantidade FROM geladeira WHERE id = -1'

    expect(evaluateQuery(database, sql, vegetables)).toMatchObject({ reason: 'wrong_rows' })
  })

  it('rejects a result larger than the display limit', () => {
    const sql =
      'SELECT a.ingrediente, a.quantidade FROM geladeira a, geladeira b, geladeira c WHERE a.id > 0'

    expect(evaluateQuery(database, sql, vegetables)).toMatchObject({ reason: 'wrong_rows' })
  })

  it.each(['SELEC ingrediente FROM geladeira', 'SELECT * FROM geladeiraa', '', 'DROP TABLE x'])(
    'returns the friendly SQL error for "%s"',
    (sql) => {
      const evaluation = evaluateQuery(database, sql, vegetables)

      expect(evaluation).toMatchObject({
        isCorrect: false,
        reason: 'sql_error',
        outcome: { status: 'error', message: evaluation.message },
      })
    },
  )

  it('rejects a mutation and undoes it', () => {
    const evaluation = evaluateQuery(database, 'DELETE FROM geladeira', vegetables)

    expect(evaluation).toMatchObject({ isCorrect: false, reason: 'wrong_command' })
    expect(selectRows('SELECT COUNT(*) FROM geladeira')).toEqual([[12]])
  })

  it('undoes a mutation sent together with a SELECT', () => {
    evaluateQuery(database, 'DELETE FROM geladeira; SELECT * FROM geladeira', vegetables)

    expect(selectRows('SELECT COUNT(*) FROM geladeira')).toEqual([[12]])
  })

  it('fails loudly when the reference query of the mission is broken', () => {
    const brokenGoal: MissionGoal = {
      type: 'query',
      referenceSql: 'SELECT nome FROM geladeira',
      isOrderRelevant: false,
    }

    expect(() => evaluateQuery(database, 'SELECT 1', brokenGoal)).toThrow(/nome/)
  })
})

describe('evaluateQuery for mutation missions', () => {
  const removeExpired: MissionGoal = {
    type: 'mutation',
    assertions: [
      {
        sql: "SELECT COUNT(*) FROM geladeira WHERE validade < '2026-10-25'",
        expectedRows: [[0]],
      },
      { sql: 'SELECT COUNT(*) FROM geladeira', expectedRows: [[10]] },
    ],
  }
  const registerSalmon: MissionGoal = {
    type: 'mutation',
    assertions: [
      {
        sql: "SELECT ingrediente, quantidade FROM geladeira WHERE ingrediente = 'Salmão'",
        expectedRows: [['Salmão', 8]],
      },
    ],
  }
  const useTomatoes: MissionGoal = {
    type: 'mutation',
    assertions: [
      {
        sql: "SELECT ingrediente, quantidade FROM geladeira WHERE ingrediente IN ('Tomate', 'Cebola')",
        expectedRows: [
          ['Cebola', 14],
          ['Tomate', 7],
        ],
      },
    ],
  }

  beforeEach(async () => {
    database = await createGameDatabase(DAY_CONTENT[3].seedSql)
  })

  it('accepts a DELETE that reaches the expected state and keeps it', () => {
    const evaluation = evaluateQuery(
      database,
      "DELETE FROM geladeira WHERE validade < '2026-10-25'",
      removeExpired,
    )

    expect(evaluation.isCorrect).toBe(true)
    expect(selectRows('SELECT COUNT(*) FROM geladeira')).toEqual([[10]])
  })

  it('accepts an INSERT that reaches the expected state', () => {
    const sql =
      "INSERT INTO geladeira (ingrediente, quantidade, validade, categoria, preco_custo) VALUES ('Salmão', 8, '2026-10-30', 'carnes', 98)"

    expect(evaluateQuery(database, sql, registerSalmon).isCorrect).toBe(true)
  })

  it('accepts an UPDATE that reaches the expected state', () => {
    const sql = "UPDATE geladeira SET quantidade = quantidade - 4 WHERE ingrediente = 'Tomate'"

    expect(evaluateQuery(database, sql, useTomatoes).isCorrect).toBe(true)
  })

  it('accepts a correct mutation followed by a SELECT to check it', () => {
    const sql =
      "DELETE FROM geladeira WHERE validade < '2026-10-25'; SELECT ingrediente FROM geladeira"

    expect(evaluateQuery(database, sql, removeExpired).isCorrect).toBe(true)
  })

  it('undoes a wrong mutation so the mission can still be solved', () => {
    const wrong = evaluateQuery(database, 'DELETE FROM geladeira', removeExpired)

    expect(wrong).toMatchObject({ isCorrect: false, reason: 'wrong_state' })
    expect(selectRows('SELECT COUNT(*) FROM geladeira')).toEqual([[14]])

    const right = evaluateQuery(
      database,
      "DELETE FROM geladeira WHERE validade < '2026-10-25'",
      removeExpired,
    )
    expect(right.isCorrect).toBe(true)
  })

  it('rejects a mutation that forgets the WHERE', () => {
    const sql = 'UPDATE geladeira SET quantidade = 7'

    expect(evaluateQuery(database, sql, useTomatoes)).toMatchObject({ reason: 'wrong_state' })
  })

  it('asks for a mutation when the player only sends a SELECT', () => {
    expect(evaluateQuery(database, 'SELECT * FROM geladeira', removeExpired)).toMatchObject({
      isCorrect: false,
      reason: 'wrong_command',
    })
  })

  it('undoes the statements that ran before an error', () => {
    const evaluation = evaluateQuery(
      database,
      'DELETE FROM geladeira; DELETE FROM geladeiraa',
      removeExpired,
    )

    expect(evaluation).toMatchObject({ reason: 'sql_error' })
    expect(selectRows('SELECT COUNT(*) FROM geladeira')).toEqual([[14]])
  })

  it('survives a command that cancels the transaction by itself', () => {
    const evaluation = evaluateQuery(
      database,
      "INSERT OR ROLLBACK INTO clientes VALUES (1, 9, 'esperando', 1, '20:00')",
      removeExpired,
    )

    expect(evaluation).toMatchObject({ reason: 'sql_error' })
    expect(
      evaluateQuery(database, "DELETE FROM geladeira WHERE validade < '2026-10-25'", removeExpired)
        .isCorrect,
    ).toBe(true)
  })

  it('fails loudly when an assertion of the mission is broken', () => {
    const brokenGoal: MissionGoal = {
      type: 'mutation',
      assertions: [{ sql: 'SELECT nome FROM geladeira', expectedRows: [] }],
    }

    expect(() => evaluateQuery(database, 'DELETE FROM geladeira', brokenGoal)).toThrow(/nome/)
    expect(selectRows('SELECT COUNT(*) FROM geladeira')).toEqual([[14]])
  })
})
