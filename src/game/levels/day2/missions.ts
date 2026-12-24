import type { Mission } from '../mission'

export const DAY2_MISSIONS: Mission[] = [
  {
    id: 'day2-count-angry',
    story: 'O salão lotou e tem gente reclamando! Vamos ver o tamanho do problema.',
    objective: "Conte quantas mesas da tabela clientes estão com o status 'irritado'.",
    goal: {
      type: 'query',
      referenceSql: "SELECT COUNT(*) FROM clientes WHERE status = 'irritado'",
      isOrderRelevant: false,
    },
    hints: [
      'COUNT(*) conta as linhas. Cada linha de clientes é uma mesa.',
      "Filtre antes de contar, com WHERE. Texto vai entre aspas: 'irritado'.",
      "SELECT COUNT(*) FROM clientes WHERE status = '...'",
    ],
  },
  {
    id: 'day2-sum-people',
    story: 'O gerente quer saber se cabe mais gente no salão.',
    objective: 'Some quantas pessoas estão no restaurante, contando todas as mesas.',
    goal: {
      type: 'query',
      referenceSql: 'SELECT SUM(numero_pessoas) FROM clientes',
      isOrderRelevant: false,
    },
    hints: [
      'COUNT contaria as mesas. Aqui queremos somar as pessoas de cada uma.',
      'SUM(coluna) soma os valores de uma coluna.',
      'A coluna é numero_pessoas: SELECT SUM(...) FROM clientes',
    ],
  },
  {
    id: 'day2-group-by-status',
    story: 'Muito bem! Agora quero uma visão geral do salão.',
    objective: 'Mostre cada status e quantas mesas estão nele.',
    goal: {
      type: 'query',
      referenceSql: 'SELECT status, COUNT(*) FROM clientes GROUP BY status',
      isOrderRelevant: false,
    },
    hints: [
      'GROUP BY junta as linhas que têm o mesmo valor em uma coluna.',
      'Com GROUP BY, o COUNT(*) conta as linhas de cada grupo.',
      'SELECT status, COUNT(*) FROM clientes GROUP BY ...',
    ],
  },
  {
    id: 'day2-orders-per-dish',
    story: 'Os pedidos não param de chegar! Vou cozinhar os iguais de uma vez só.',
    objective: 'Mostre cada prato_pedido e quantas vezes ele foi pedido.',
    goal: {
      type: 'query',
      referenceSql: 'SELECT prato_pedido, COUNT(*) FROM pedidos GROUP BY prato_pedido',
      isOrderRelevant: false,
    },
    hints: [
      'Agora os dados estão na tabela pedidos.',
      'Agrupe pela coluna que você quer ver sem repetição.',
      'SELECT prato_pedido, COUNT(*) FROM pedidos GROUP BY ...',
    ],
  },
]
