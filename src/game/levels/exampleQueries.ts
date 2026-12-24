export interface ExampleQuery {
  label: string
  sql: string
}

// Valem para todos os dias: só dependem do schema e do cliente de id 1, presente em todos os seeds.
export const ERROR_EXAMPLES: ExampleQuery[] = [
  {
    label: 'Tabela inexistente',
    sql: 'SELECT * FROM geladeiraa;',
  },
  {
    label: 'Coluna inexistente',
    sql: 'SELECT nome FROM geladeira;',
  },
  {
    label: 'Erro de sintaxe',
    sql: 'SELEC 1;',
  },
  {
    label: 'Consulta incompleta',
    sql: 'SELECT * FROM geladeira WHERE;',
  },
  {
    label: 'Duplicar identificador',
    sql: "INSERT INTO clientes (id, mesa, status, numero_pessoas, horario_chegada) VALUES (1, 9, 'esperando', 1, '20:00');",
  },
  {
    label: 'Faltou campo obrigatório',
    sql: "INSERT INTO geladeira (id, quantidade, validade, categoria, preco_custo) VALUES (50, 1, '2026-11-01', 'temperos', 1.0);",
  },
]
