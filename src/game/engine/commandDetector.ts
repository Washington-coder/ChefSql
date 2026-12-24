import { splitStatements } from './sqlText'

export type SqlCommand = 'select' | 'insert' | 'update' | 'delete' | 'join'

// A ordem importa: uma alteração pode conter SELECT e JOIN, e um JOIN sempre contém SELECT.
const COMMAND_PATTERNS: [SqlCommand, RegExp][] = [
  ['insert', /\bINSERT\b/i],
  ['update', /\bUPDATE\b/i],
  ['delete', /\bDELETE\b/i],
  ['join', /\bJOIN\b/i],
  ['select', /\bSELECT\b/i],
]

// Com vários comandos, vale o último: é o resultado dele que aparece na tela.
export function detectCommand(sql: string): SqlCommand | null {
  const lastStatement = splitStatements(sql).at(-1) ?? ''
  const match = COMMAND_PATTERNS.find(([, pattern]) => pattern.test(lastStatement))
  return match?.[0] ?? null
}
