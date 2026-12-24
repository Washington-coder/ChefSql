import { splitStatements } from './sqlText'

// Comandos que mudam a estrutura do banco, controlam transações ou alteram o próprio SQLite.
// EXPLAIN entra na lista porque "EXPLAIN PRAGMA ..." também aplica o PRAGMA.
const BLOCKED_COMMANDS = new Set([
  'ALTER',
  'ANALYZE',
  'ATTACH',
  'BEGIN',
  'COMMIT',
  'CREATE',
  'DETACH',
  'DROP',
  'END',
  'EXPLAIN',
  'PRAGMA',
  'REINDEX',
  'RELEASE',
  'ROLLBACK',
  'SAVEPOINT',
  'VACUUM',
])

// A checagem é feita no texto, e não com os comandos já preparados pelo SQLite,
// porque um PRAGMA faz efeito só de ser preparado.
export function findBlockedCommand(sql: string): string | null {
  for (const statement of splitStatements(sql)) {
    const command = /\w+/.exec(statement)?.[0].toUpperCase()
    if (command !== undefined && BLOCKED_COMMANDS.has(command)) {
      return command
    }
  }

  return null
}
