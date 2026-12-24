const COMMENTS_AND_QUOTED_TEXT =
  /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|\[[^\]]*\]/g

// Tira os comentários e textos entre aspas, onde uma palavra como DROP ou um ponto e vírgula
// não têm significado. Serve para analisar o SQL, não para executá-lo.
export function blankCommentsAndQuotes(sql: string): string {
  return sql.replace(COMMENTS_AND_QUOTED_TEXT, ' ')
}

export function splitStatements(sql: string): string[] {
  return blankCommentsAndQuotes(sql)
    .split(';')
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0)
}
