import { describe, expect, it } from 'vitest'
import { findBlockedCommand } from './queryGuard'

describe('findBlockedCommand', () => {
  it.each([
    ['DROP TABLE receitas', 'DROP'],
    ['  create table x (id INTEGER)', 'CREATE'],
    ['SELECT 1; DROP TABLE receitas', 'DROP'],
    ['/* x */ DROP TABLE receitas', 'DROP'],
    ['-- x\nDROP TABLE receitas', 'DROP'],
    ["SELECT 'it''s; ok'; PRAGMA foreign_keys = OFF", 'PRAGMA'],
    ['EXPLAIN PRAGMA foreign_keys = OFF', 'EXPLAIN'],
    ['SAVEPOINT s', 'SAVEPOINT'],
  ])('finds the blocked command in "%s"', (sql, command) => {
    expect(findBlockedCommand(sql)).toBe(command)
  })

  it.each([
    'SELECT * FROM geladeira',
    'SELECT 1; UPDATE geladeira SET quantidade = 0;',
    "SELECT 'x; DROP TABLE receitas'",
    'SELECT 1 AS "a; DROP", 2 AS [b; DROP], 3 AS `c; DROP`',
    '/* DROP TABLE receitas; */ SELECT 1 -- ; DROP',
    'SELECT CASE WHEN 1 THEN 2 END',
    'SELEC 1',
    '',
  ])('allows "%s"', (sql) => {
    expect(findBlockedCommand(sql)).toBeNull()
  })
})
