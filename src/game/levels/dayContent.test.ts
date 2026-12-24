// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createGameDatabase, type CellValue, type GameDatabase } from '../engine/sqlDatabase'
import { DAY_CONTENT, DAY_IDS } from './dayContent'
import { ERROR_EXAMPLES, RECIPE_EXAMPLES } from './exampleQueries'

let database: GameDatabase

function selectRows(sql: string): CellValue[][] {
  const outcome = database.runQuery(sql)
  if (outcome.status === 'error') {
    throw new Error(`${outcome.message} (${outcome.detail})`)
  }
  return outcome.result.rows
}

describe.each(DAY_IDS)('day %i content', (dayId) => {
  beforeEach(async () => {
    database = await createGameDatabase(DAY_CONTENT[dayId].seedSql)
  })

  afterEach(() => {
    database.close()
  })

  it('fills the four tables', () => {
    const tables = database.getTableOverviews()

    expect(tables).toHaveLength(4)
    expect(tables.every((table) => table.rowCount > 0)).toBe(true)
  })

  it('links every order to an existing customer and recipe', () => {
    expect(
      selectRows(
        'SELECT * FROM pedidos WHERE mesa_id NOT IN (SELECT id FROM clientes) OR prato_pedido NOT IN (SELECT nome_prato FROM receitas)',
      ),
    ).toEqual([])
  })

  it('stocks every ingredient used by the recipes', () => {
    expect(
      selectRows(
        'SELECT * FROM receitas WHERE ingrediente_necessario NOT IN (SELECT ingrediente FROM geladeira)',
      ),
    ).toEqual([])
  })

  it('uses only the categories and statuses from the specification', () => {
    expect(
      selectRows(
        "SELECT categoria FROM geladeira WHERE categoria NOT IN ('carnes', 'vegetais', 'temperos')",
      ),
    ).toEqual([])
    expect(
      selectRows(
        "SELECT status FROM clientes WHERE status NOT IN ('esperando', 'comendo', 'irritado')",
      ),
    ).toEqual([])
  })

  it.each(DAY_CONTENT[dayId].examples)('runs the example "$label"', ({ sql }) => {
    const outcome = database.runQuery(sql)

    expect(outcome.status).toBe('success')
    if (outcome.status === 'success') {
      expect(outcome.result.rowCount).toBeGreaterThan(0)
    }
  })

  it('lets the player invent a recipe with the sandbox examples', () => {
    const [createDish, orderDish, checkStock] = RECIPE_EXAMPLES

    expect(database.runQuery(createDish.sql).status).toBe('success')
    expect(database.runQuery(orderDish.sql).status).toBe('success')
    expect(selectRows(checkStock.sql).filter(([dish]) => dish === 'Batata do chef')).toHaveLength(2)
  })

  it.each(ERROR_EXAMPLES)('fails on purpose with "$label"', ({ sql }) => {
    const outcome = database.runQuery(sql)

    expect(outcome.status).toBe('error')
    if (outcome.status === 'error') {
      expect(outcome.code).not.toBe('unknown')
    }
  })
})

describe('data that each day needs for its missions', () => {
  afterEach(() => {
    database.close()
  })

  it('day 2 has a different number of tables and people', async () => {
    database = await createGameDatabase(DAY_CONTENT[2].seedSql)

    const [[tables, people]] = selectRows('SELECT COUNT(*), SUM(numero_pessoas) FROM clientes')

    expect(tables).not.toBe(people)
    expect(
      selectRows('SELECT status, COUNT(*) FROM clientes GROUP BY status ORDER BY status'),
    ).toEqual([
      ['comendo', 4],
      ['esperando', 5],
      ['irritado', 3],
    ])
  })

  it('day 3 has expired items and one that expires on the reference date', async () => {
    database = await createGameDatabase(DAY_CONTENT[3].seedSql)

    expect(selectRows("SELECT COUNT(*) FROM geladeira WHERE validade < '2026-10-25'")).toEqual([
      [4],
    ])
    expect(selectRows("SELECT ingrediente FROM geladeira WHERE validade = '2026-10-25'")).toEqual([
      ['Tomate'],
    ])
  })

  it('day 4 has recipes nobody ordered and a customer without orders', async () => {
    database = await createGameDatabase(DAY_CONTENT[4].seedSql)

    expect(
      selectRows(
        'SELECT DISTINCT nome_prato FROM receitas WHERE nome_prato NOT IN (SELECT prato_pedido FROM pedidos) ORDER BY nome_prato',
      ),
    ).toEqual([['Aspargos na brasa'], ['Batata rústica']])
    expect(
      selectRows('SELECT mesa FROM clientes WHERE id NOT IN (SELECT mesa_id FROM pedidos)'),
    ).toEqual([[6]])
  })
})
