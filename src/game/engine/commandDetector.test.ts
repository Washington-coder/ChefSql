import { describe, expect, it } from 'vitest'
import { detectCommand } from './commandDetector'

describe('detectCommand', () => {
  it.each([
    ['SELECT * FROM geladeira', 'select'],
    ['select count(*) from clientes', 'select'],
    ['INSERT INTO pedidos (mesa_id) VALUES (1)', 'insert'],
    ['UPDATE geladeira SET quantidade = 0', 'update'],
    ["DELETE FROM geladeira WHERE validade < '2026-10-25'", 'delete'],
    ['SELECT * FROM pedidos p INNER JOIN receitas r ON r.nome_prato = p.prato_pedido', 'join'],
    ['SELECT * FROM pedidos LEFT JOIN clientes ON clientes.id = mesa_id', 'join'],
  ])('maps "%s" to %s', (sql, command) => {
    expect(detectCommand(sql)).toBe(command)
  })

  it.each([
    ['comments', '/* DELETE */ -- UPDATE\nSELECT 1', 'select'],
    ['text inside quotes', "SELECT 'INSERT INTO x JOIN y'", 'select'],
    ['quoted identifiers', 'SELECT "join" FROM [delete]', 'select'],
  ])('ignores command names in %s', (_, sql, command) => {
    expect(detectCommand(sql)).toBe(command)
  })

  it('gives priority to the mutation when it reads data with SELECT or JOIN', () => {
    expect(
      detectCommand('INSERT INTO pedidos SELECT p.* FROM pedidos p JOIN clientes c ON c.id = 1'),
    ).toBe('insert')
    expect(detectCommand('WITH v AS (SELECT 1 AS id) DELETE FROM pedidos WHERE id IN v')).toBe(
      'delete',
    )
  })

  it('uses the last statement, the same one whose result is shown', () => {
    expect(detectCommand('UPDATE geladeira SET quantidade = 0; SELECT * FROM geladeira;')).toBe(
      'select',
    )
    expect(detectCommand('SELECT 1; DELETE FROM pedidos; -- fim')).toBe('delete')
  })

  it.each(['', '   ', '-- só um comentário', 'SELEC 1'])('returns null for "%s"', (sql) => {
    expect(detectCommand(sql)).toBeNull()
  })
})
