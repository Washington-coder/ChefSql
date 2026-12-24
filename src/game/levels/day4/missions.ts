import type { Mission } from '../mission'

export const DAY4_MISSIONS: Mission[] = [
  {
    id: 'day4-dishes-and-ingredients',
    story: 'Noite de banquete! Os pedidos estão em uma tabela e as receitas, em outra.',
    objective:
      'Cruze pedidos com receitas e mostre prato_pedido e ingrediente_necessario de cada pedido.',
    goal: {
      type: 'query',
      referenceSql:
        'SELECT p.prato_pedido, r.ingrediente_necessario FROM pedidos p INNER JOIN receitas r ON p.prato_pedido = r.nome_prato',
      isOrderRelevant: false,
    },
    hints: [
      'INNER JOIN junta duas tabelas, e ON diz quais colunas precisam ser iguais.',
      'Veja a aba "mapa": pedidos.prato_pedido liga com receitas.nome_prato.',
      'SELECT prato_pedido, ingrediente_necessario FROM pedidos INNER JOIN receitas ON prato_pedido = ...',
    ],
  },
  {
    id: 'day4-table-ingredients',
    story: 'A mesa 4 é VIP, e o garçom esqueceu o que vai nos pratos dela!',
    objective: 'Mostre o ingrediente_necessario de tudo que a mesa_id 4 pediu.',
    goal: {
      type: 'query',
      referenceSql:
        'SELECT r.ingrediente_necessario FROM pedidos p INNER JOIN receitas r ON p.prato_pedido = r.nome_prato WHERE p.mesa_id = 4',
      isOrderRelevant: false,
    },
    hints: [
      'É a mesma junção do pedido anterior, com um filtro a mais.',
      'O WHERE vem depois do ON.',
      '... FROM pedidos INNER JOIN receitas ON prato_pedido = nome_prato WHERE mesa_id = ...',
    ],
  },
  {
    id: 'day4-vip-tables',
    story: 'Os convidados VIP merecem atenção especial.',
    objective: "Cruze clientes com pedidos e mostre mesa e prato_pedido de cada pedido 'VIP'.",
    goal: {
      type: 'query',
      referenceSql:
        "SELECT c.mesa, p.prato_pedido FROM clientes c INNER JOIN pedidos p ON p.mesa_id = c.id WHERE p.prioridade = 'VIP'",
      isOrderRelevant: false,
    },
    hints: [
      'Desta vez as tabelas são clientes e pedidos. Confira a ligação na aba "mapa".',
      'As duas tabelas têm uma coluna id. Escreva o nome da tabela antes: clientes.id = pedidos.mesa_id.',
      "SELECT mesa, prato_pedido FROM clientes INNER JOIN pedidos ON clientes.id = pedidos.mesa_id WHERE prioridade = '...'",
    ],
  },
  {
    id: 'day4-shopping-list',
    story: 'Último desafio, chefe: use tudo que aprendeu para separar os ingredientes do banquete!',
    objective:
      'Mostre cada ingrediente_necessario e a soma de quantidade_necessaria para fazer todos os pedidos.',
    goal: {
      type: 'query',
      referenceSql:
        'SELECT r.ingrediente_necessario, SUM(r.quantidade_necessaria) FROM pedidos p INNER JOIN receitas r ON p.prato_pedido = r.nome_prato GROUP BY r.ingrediente_necessario',
      isOrderRelevant: false,
    },
    hints: [
      'Comece pela junção de pedidos com receitas, como no primeiro pedido da noite.',
      'Depois agrupe por ingrediente e use SUM na quantidade de cada grupo.',
      'SELECT ingrediente_necessario, SUM(quantidade_necessaria) FROM pedidos INNER JOIN receitas ON prato_pedido = nome_prato GROUP BY ...',
    ],
  },
]
