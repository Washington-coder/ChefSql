// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { evaluateQuery } from '../engine/evaluator'
import { createGameDatabase, type GameDatabase } from '../engine/sqlDatabase'
import { DAY_CONTENT, DAY_IDS } from './dayContent'

interface MissionAnswers {
  /** A primeira é a solução de referência; as outras são formas diferentes de acertar. */
  right: string[]
  /** Erros comuns de quem está aprendendo. */
  wrong: string[]
}

const ANSWERS: Record<string, MissionAnswers> = {
  'day1-list-fridge': {
    right: [
      'SELECT * FROM geladeira',
      'select id, ingrediente, quantidade, validade, categoria, preco_custo from geladeira;',
    ],
    wrong: ['SELECT ingrediente FROM geladeira', 'SELECT * FROM clientes'],
  },
  'day1-tomato-stock': {
    right: [
      "SELECT quantidade FROM geladeira WHERE ingrediente = 'Tomate'",
      "SELECT quantidade FROM geladeira WHERE ingrediente LIKE 'tomate'",
    ],
    wrong: [
      'SELECT quantidade FROM geladeira',
      "SELECT quantidade FROM geladeira WHERE ingrediente = 'tomate'",
      "SELECT * FROM geladeira WHERE ingrediente = 'Tomate'",
      'SELECT quantidade FROM geladeira WHERE ingrediente = Tomate',
    ],
  },
  'day1-expiring-soon': {
    right: [
      "SELECT ingrediente, validade FROM geladeira WHERE validade <= '2026-10-26'",
      "SELECT validade, ingrediente FROM geladeira WHERE validade < '2026-10-27' ORDER BY validade",
    ],
    wrong: [
      "SELECT ingrediente, validade FROM geladeira WHERE validade >= '2026-10-26'",
      "SELECT ingrediente, validade FROM geladeira WHERE validade BETWEEN '2026-10-23' AND '2026-10-26'",
    ],
  },
  'day1-most-expensive': {
    right: ['SELECT ingrediente, preco_custo FROM geladeira ORDER BY preco_custo DESC LIMIT 3'],
    wrong: [
      'SELECT ingrediente, preco_custo FROM geladeira ORDER BY preco_custo LIMIT 3',
      'SELECT ingrediente, preco_custo FROM geladeira ORDER BY preco_custo DESC',
      'SELECT ingrediente, preco_custo FROM geladeira LIMIT 3',
      'SELECT ingrediente, preco_custo FROM geladeira WHERE preco_custo > 60 ORDER BY preco_custo',
    ],
  },
  'day2-count-angry': {
    right: [
      "SELECT COUNT(*) FROM clientes WHERE status = 'irritado'",
      "SELECT COUNT(id) AS total FROM clientes WHERE status = 'irritado'",
    ],
    wrong: [
      'SELECT COUNT(*) FROM clientes',
      "SELECT SUM(numero_pessoas) FROM clientes WHERE status = 'irritado'",
      "SELECT * FROM clientes WHERE status = 'irritado'",
    ],
  },
  'day2-sum-people': {
    right: ['SELECT SUM(numero_pessoas) AS pessoas FROM clientes'],
    wrong: ['SELECT COUNT(*) FROM clientes', 'SELECT COUNT(numero_pessoas) FROM clientes'],
  },
  'day2-group-by-status': {
    right: [
      'SELECT status, COUNT(*) FROM clientes GROUP BY status',
      'SELECT status, COUNT(id) AS mesas FROM clientes GROUP BY status ORDER BY mesas DESC',
    ],
    wrong: [
      'SELECT status, COUNT(*) FROM clientes',
      'SELECT status, SUM(numero_pessoas) FROM clientes GROUP BY status',
    ],
  },
  'day2-orders-per-dish': {
    right: ['SELECT prato_pedido, COUNT(*) FROM pedidos GROUP BY prato_pedido'],
    wrong: [
      'SELECT mesa_id, COUNT(*) FROM pedidos GROUP BY mesa_id',
      'SELECT DISTINCT prato_pedido FROM pedidos',
    ],
  },
  'day3-insert-broccoli': {
    right: [
      "INSERT INTO geladeira (ingrediente, quantidade, validade, categoria, preco_custo) VALUES ('Brócolis', 20, '2026-11-02', 'vegetais', 7.5)",
      "INSERT INTO geladeira VALUES (15, 'Brócolis', 20, '2026-11-02', 'vegetais', 7.5)",
    ],
    wrong: [
      "INSERT INTO geladeira (ingrediente, quantidade, validade, categoria, preco_custo) VALUES ('Brócolis', 2, '2026-11-02', 'vegetais', 7.5)",
      "INSERT INTO geladeira (ingrediente, quantidade) VALUES ('Brócolis', 20)",
      "UPDATE geladeira SET ingrediente = 'Brócolis', quantidade = 20, validade = '2026-11-02', categoria = 'vegetais', preco_custo = 7.5 WHERE id = 1",
    ],
  },
  'day3-restock-potatoes': {
    right: [
      "UPDATE geladeira SET quantidade = quantidade + 50 WHERE ingrediente = 'Batata'",
      'UPDATE geladeira SET quantidade = 80 WHERE id = 8',
    ],
    wrong: [
      'UPDATE geladeira SET quantidade = quantidade + 50',
      "UPDATE geladeira SET quantidade = 50 WHERE ingrediente = 'Batata'",
    ],
  },
  'day3-use-eggs': {
    right: ["UPDATE geladeira SET quantidade = quantidade - 6 WHERE ingrediente = 'Ovo caipira'"],
    wrong: [
      "UPDATE geladeira SET quantidade = 6 WHERE ingrediente = 'Ovo caipira'",
      "UPDATE geladeira SET quantidade = quantidade - 6 WHERE ingrediente = 'Ovo'",
    ],
  },
  'day3-delete-expired': {
    right: [
      "DELETE FROM geladeira WHERE validade < '2026-10-25'",
      "DELETE FROM geladeira WHERE validade <= '2026-10-24'",
    ],
    wrong: [
      "DELETE FROM geladeira WHERE validade <= '2026-10-25'",
      'DELETE FROM geladeira',
      "DELETE FROM geladeira WHERE validade > '2026-10-25'",
      "DELETE FROM geladeira WHERE validade < '2026-10-25'; DELETE FROM pedidos",
    ],
  },
  'day4-dishes-and-ingredients': {
    right: [
      'SELECT p.prato_pedido, r.ingrediente_necessario FROM pedidos p INNER JOIN receitas r ON p.prato_pedido = r.nome_prato',
      'SELECT prato_pedido, ingrediente_necessario FROM receitas JOIN pedidos ON nome_prato = prato_pedido',
    ],
    wrong: [
      'SELECT nome_prato, ingrediente_necessario FROM receitas',
      'SELECT prato_pedido, ingrediente_necessario FROM pedidos INNER JOIN receitas',
      'SELECT prato_pedido, ingrediente_necessario FROM pedidos JOIN receitas ON pedidos.id = receitas.id',
    ],
  },
  'day4-table-ingredients': {
    right: [
      'SELECT ingrediente_necessario FROM pedidos INNER JOIN receitas ON prato_pedido = nome_prato WHERE mesa_id = 4',
    ],
    wrong: [
      'SELECT ingrediente_necessario FROM pedidos INNER JOIN receitas ON prato_pedido = nome_prato',
      'SELECT ingrediente_necessario FROM pedidos INNER JOIN receitas ON prato_pedido = nome_prato WHERE pedidos.id = 4',
    ],
  },
  'day4-vip-tables': {
    right: [
      "SELECT mesa, prato_pedido FROM clientes INNER JOIN pedidos ON clientes.id = pedidos.mesa_id WHERE prioridade = 'VIP'",
    ],
    wrong: [
      'SELECT mesa, prato_pedido FROM clientes INNER JOIN pedidos ON clientes.id = pedidos.mesa_id',
      "SELECT mesa, prato_pedido FROM clientes INNER JOIN pedidos ON clientes.id = pedidos.id WHERE prioridade = 'VIP'",
    ],
  },
  'day4-shopping-list': {
    right: [
      'SELECT ingrediente_necessario, SUM(quantidade_necessaria) AS total FROM pedidos INNER JOIN receitas ON prato_pedido = nome_prato GROUP BY ingrediente_necessario',
    ],
    wrong: [
      'SELECT ingrediente_necessario, SUM(quantidade_necessaria) FROM receitas GROUP BY ingrediente_necessario',
      'SELECT ingrediente_necessario, COUNT(*) FROM pedidos INNER JOIN receitas ON prato_pedido = nome_prato GROUP BY ingrediente_necessario',
    ],
  },
}

describe.each(DAY_IDS)('day %i missions', (dayId) => {
  const { missions, seedSql } = DAY_CONTENT[dayId]
  let database: GameDatabase

  beforeEach(async () => {
    database = await createGameDatabase(seedSql)
  })

  afterEach(() => {
    database.close()
  })

  // As missões do Dia 3 dependem das alterações das anteriores.
  function solveMissionsBefore(missionIndex: number) {
    for (const { id, goal } of missions.slice(0, missionIndex)) {
      expect(evaluateQuery(database, ANSWERS[id].right[0], goal).isCorrect).toBe(true)
    }
  }

  describe.each(missions.map((mission, index) => ({ ...mission, index })))(
    '$id',
    ({ id, goal, hints, index }) => {
      it.each(ANSWERS[id].right)('accepts %s', (sql) => {
        solveMissionsBefore(index)

        expect(evaluateQuery(database, sql, goal)).toMatchObject({ isCorrect: true })
      })

      it.each(ANSWERS[id].wrong)('rejects %s', (sql) => {
        solveMissionsBefore(index)

        expect(evaluateQuery(database, sql, goal)).toMatchObject({ isCorrect: false })
      })

      it('offers gradual hints that never are the full answer', () => {
        solveMissionsBefore(index)

        expect(hints.length).toBeGreaterThanOrEqual(2)
        for (const hint of hints) {
          expect(evaluateQuery(database, hint, goal).isCorrect).toBe(false)
        }
      })
    },
  )
})
