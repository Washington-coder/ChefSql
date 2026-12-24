import { blankCommentsAndQuotes } from '../../game/engine/sqlText'

export interface SqlCompletion {
  start: number
  end: number
  suggestions: string[]
}

// Cabe abaixo do cursor sem sair da tela, já que o editor fica preso ao rodapé.
export const MAX_SUGGESTIONS = 4

// A ordem é a de exibição: primeiro o que o jogo ensina ou usa mais.
export const SUGGESTED_COMMANDS = [
  'SELECT',
  'FROM',
  'WHERE',
  'ORDER BY',
  'GROUP BY',
  'LIMIT',
  'COUNT',
  'SUM',
  'INSERT INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE FROM',
  'INNER JOIN',
  'ON',
  'AND',
  'OR',
  'NOT',
  'IN',
  'IS NULL',
  'IS NOT NULL',
  'NULL',
  'LIKE',
  'BETWEEN',
  'AS',
  'ASC',
  'DESC',
  'DISTINCT',
  'HAVING',
  'MAX',
  'MIN',
  'AVG',
  'JOIN',
  'LEFT JOIN',
]

const TYPED_WORD = /(?<![\p{L}\d_.])[a-z]+$/iu
const TYPED_WORD_PAIR = /[a-z]+\s+[a-z]+$/i

export function findCompletion(sql: string, cursor: number): SqlCompletion | null {
  const beforeCursor = sql.slice(0, cursor)
  const word = TYPED_WORD.exec(beforeCursor)?.[0]
  const isInsideWord = /^\w/.test(sql.slice(cursor))
  if (word === undefined || isInsideWord || isInsideCommentOrQuotes(beforeCursor)) {
    return null
  }

  // O par vem antes para que "ORDER B" continue em ORDER BY, em vez de sugerir BETWEEN.
  const wordPair = TYPED_WORD_PAIR.exec(beforeCursor)?.[0]
  const typed =
    wordPair !== undefined && findCommandsStartingWith(wordPair).length > 0 ? wordPair : word

  const suggestions = findCommandsStartingWith(typed)
    .filter((command) => command !== normalize(typed))
    .slice(0, MAX_SUGGESTIONS)

  return suggestions.length === 0
    ? null
    : { start: cursor - typed.length, end: cursor, suggestions }
}

function findCommandsStartingWith(typed: string): string[] {
  return SUGGESTED_COMMANDS.filter((command) => command.startsWith(normalize(typed)))
}

function normalize(typed: string): string {
  return typed.toUpperCase().replace(/\s+/g, ' ')
}

function isInsideCommentOrQuotes(beforeCursor: string): boolean {
  const code = blankCommentsAndQuotes(beforeCursor)
  const hasOpenQuote = /['"`[]/.test(code)
  const endsInComment = !/[a-z]$/i.test(code)
  return hasOpenQuote || endsInComment
}
