import type { ExampleQuery } from '../exampleQueries'

export const DAY3_EXAMPLES: ExampleQuery[] = [
  {
    label: 'Tudo na geladeira',
    sql: 'SELECT * FROM geladeira;',
  },
  {
    label: 'Todos os pedidos',
    sql: 'SELECT * FROM pedidos;',
  },
  {
    label: 'Registrar um pedido',
    sql: "INSERT INTO pedidos (mesa_id, prato_pedido, prioridade) VALUES (1, 'Omelete de ervas', 'normal');",
  },
  {
    label: 'Servir a mesa 1',
    sql: "UPDATE clientes SET status = 'comendo' WHERE mesa = 1;",
  },
  {
    label: 'Cancelar um pedido',
    sql: 'DELETE FROM pedidos WHERE id = 1;',
  },
]
