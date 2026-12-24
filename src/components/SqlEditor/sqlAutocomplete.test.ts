import { describe, expect, it } from 'vitest'
import { findBlockedCommand } from '../../game/engine/queryGuard'
import { findCompletion, MAX_SUGGESTIONS, SUGGESTED_COMMANDS } from './sqlAutocomplete'

function suggest(sqlBeforeCursor: string, sqlAfterCursor = ''): string[] {
  const completion = findCompletion(sqlBeforeCursor + sqlAfterCursor, sqlBeforeCursor.length)
  return completion?.suggestions ?? []
}

describe('findCompletion', () => {
  it.each([
    ['s', ['SELECT', 'SUM', 'SET']],
    ['SEL', ['SELECT']],
    ['SELECT * FROM geladeira wh', ['WHERE']],
    ['SELECT * FROM geladeira\nor', ['ORDER BY']],
    ['SELECT cou', ['COUNT']],
    ['SELECT 1; del', ['DELETE FROM']],
  ])('suggests the commands that start with the word being typed in "%s"', (sql, expected) => {
    expect(suggest(sql)).toEqual(expected)
  })

  it.each([
    ['SELECT * FROM geladeira ORDER B', ['ORDER BY']],
    ['insert in', ['INSERT INTO']],
    ['SELECT * FROM pedidos inner  j', ['INNER JOIN']],
    ['WHERE validade is not', ['IS NOT NULL']],
  ])('continues a command made of two words in "%s"', (sql, expected) => {
    expect(suggest(sql)).toEqual(expected)
  })

  it('tells which part of the text the suggestion replaces', () => {
    const sql = 'SELECT * FROM geladeira ORDER B LIMIT 3'

    const completion = findCompletion(sql, sql.indexOf(' LIMIT'))

    expect(sql.slice(completion?.start, completion?.end)).toBe('ORDER B')
  })

  it.each([
    ['nothing was typed yet', ''],
    ['the last character is a space', 'SELECT '],
    ['the command is already complete', 'select'],
    ['a command made of two words is already complete', 'SELECT * FROM geladeira ORDER BY'],
    ['no command starts like this', 'SELECT * FROM geladeira'],
    ['the word is a column after a dot', 'SELECT c.s'],
    ['the cursor is inside a string', "SELECT * FROM geladeira WHERE ingrediente = 's"],
    ['the cursor is inside a quoted identifier', 'SELECT "s'],
    ['the cursor is inside a line comment', 'SELECT 1 -- s'],
    ['the cursor is inside a block comment', 'SELECT 1 /* s'],
  ])('suggests nothing when %s', (_, sql) => {
    expect(suggest(sql)).toEqual([])
  })

  it('suggests nothing when the cursor is in the middle of a word', () => {
    expect(suggest('SE', 'LECT * FROM geladeira')).toEqual([])
  })

  it('still suggests after a closed string or comment', () => {
    expect(suggest("SELECT 'a' /* b */ fr")).toEqual(['FROM'])
  })

  it('limits the number of suggestions', () => {
    expect(suggest('i')).toHaveLength(MAX_SUGGESTIONS)
  })

  it('never suggests a command that the game blocks', () => {
    expect(SUGGESTED_COMMANDS.filter((command) => findBlockedCommand(command) !== null)).toEqual([])
  })
})
