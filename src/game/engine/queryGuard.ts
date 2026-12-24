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

const COMMENTS_AND_QUOTED_TEXT =
  /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|\[[^\]]*\]/g

// A checagem é feita no texto, e não com os comandos já preparados pelo SQLite,
// porque um PRAGMA faz efeito só de ser preparado.
export function findBlockedCommand(sql: string): string | null {
  const statements = sql.replace(COMMENTS_AND_QUOTED_TEXT, ' ').split(';')

  for (const statement of statements) {
    const command = /\w+/.exec(statement)?.[0].toUpperCase()
    if (command !== undefined && BLOCKED_COMMANDS.has(command)) {
      return command
    }
  }

  return null
}
