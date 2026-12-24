import type { ExampleQuery } from '../exampleQueries'

export const DAY2_EXAMPLES: ExampleQuery[] = [
  {
    label: 'Todas as mesas',
    sql: 'SELECT * FROM clientes;',
  },
  {
    label: 'Contar pedidos',
    sql: 'SELECT COUNT(*) AS total_pedidos FROM pedidos;',
  },
  {
    label: 'Somar o estoque',
    sql: 'SELECT SUM(quantidade) AS total_itens FROM geladeira;',
  },
  {
    label: 'Itens por categoria',
    sql: 'SELECT categoria, COUNT(*) AS itens FROM geladeira GROUP BY categoria;',
  },
  {
    label: 'Pedidos por prioridade',
    sql: 'SELECT prioridade, COUNT(*) AS pedidos FROM pedidos GROUP BY prioridade;',
  },
]
