const COMMENTS_AND_QUOTED_TEXT =
  /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|\[[^\]]*\]/g

// Separa os comandos sem os comentários e textos entre aspas, onde uma palavra como DROP
// ou um ponto e vírgula não têm significado. Serve para analisar o SQL, não para executá-lo.
export function splitStatements(sql: string): string[] {
  return sql
    .replace(COMMENTS_AND_QUOTED_TEXT, ' ')
    .split(';')
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0)
}
