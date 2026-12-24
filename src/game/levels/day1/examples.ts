import type { ExampleQuery } from '../exampleQueries'

export const DAY1_EXAMPLES: ExampleQuery[] = [
  {
    label: 'Tudo na geladeira',
    sql: 'SELECT * FROM geladeira;',
  },
  {
    label: 'Filtrar por categoria',
    sql: "SELECT ingrediente, quantidade FROM geladeira WHERE categoria = 'vegetais';",
  },
  {
    label: 'Perto de vencer',
    sql: "SELECT ingrediente, validade FROM geladeira WHERE validade <= '2026-10-26' ORDER BY validade ASC;",
  },
  {
    label: '3 mais caros',
    sql: 'SELECT ingrediente, preco_custo FROM geladeira ORDER BY preco_custo DESC LIMIT 3;',
  },
  {
    label: 'Juntar pedidos e clientes',
    sql: 'SELECT c.mesa, p.prato_pedido FROM pedidos p INNER JOIN clientes c ON p.mesa_id = c.id ORDER BY c.mesa;',
  },
]
