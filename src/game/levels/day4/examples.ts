import type { ExampleQuery } from '../exampleQueries'

export const DAY4_EXAMPLES: ExampleQuery[] = [
  {
    label: 'Todas as receitas',
    sql: 'SELECT * FROM receitas;',
  },
  {
    label: 'Pedidos de cada mesa',
    sql: 'SELECT c.mesa, p.prato_pedido FROM clientes c INNER JOIN pedidos p ON p.mesa_id = c.id ORDER BY c.mesa;',
  },
  {
    label: 'Mesas com pedido VIP',
    sql: "SELECT c.mesa, c.numero_pessoas, p.prato_pedido FROM clientes c INNER JOIN pedidos p ON p.mesa_id = c.id WHERE p.prioridade = 'VIP';",
  },
  {
    label: 'Estoque de cada receita',
    sql: 'SELECT r.nome_prato, g.ingrediente, g.quantidade FROM receitas r INNER JOIN geladeira g ON g.ingrediente = r.ingrediente_necessario ORDER BY r.nome_prato;',
  },
]
