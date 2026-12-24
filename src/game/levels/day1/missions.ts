import type { Mission } from '../mission'

export const DAY1_MISSIONS: Mission[] = [
  {
    id: 'day1-list-fridge',
    story: 'Bom dia, chefe! Antes de abrir o quiosque, vamos ver o que temos.',
    objective: 'Liste todos os ingredientes da geladeira, com todas as colunas.',
    goal: { type: 'query', referenceSql: 'SELECT * FROM geladeira', isOrderRelevant: false },
    hints: [
      'SELECT escolhe as colunas e FROM diz de qual tabela elas vêm.',
      'O asterisco (*) significa "todas as colunas".',
      'Falta só o nome da tabela: SELECT * FROM ...',
    ],
  },
  {
    id: 'day1-tomato-stock',
    story: 'Já pediram salada! Será que temos tomate suficiente?',
    objective: 'Mostre só a quantidade do ingrediente Tomate.',
    goal: {
      type: 'query',
      referenceSql: "SELECT quantidade FROM geladeira WHERE ingrediente = 'Tomate'",
      isOrderRelevant: false,
    },
    hints: [
      'WHERE filtra as linhas: só passam as que cumprem a condição.',
      "Texto vai entre aspas simples e igual ao da tabela, com a letra maiúscula: 'Tomate'.",
      "SELECT quantidade FROM geladeira WHERE ingrediente = '...'",
    ],
  },
  {
    id: 'day1-expiring-soon',
    story: 'Hoje é 2026-10-23 e nada pode estragar na nossa cozinha.',
    objective:
      'Mostre ingrediente e validade de tudo que vence em até 3 dias (validade até 2026-10-26). O que já venceu também entra.',
    goal: {
      type: 'query',
      referenceSql: "SELECT ingrediente, validade FROM geladeira WHERE validade <= '2026-10-26'",
      isOrderRelevant: false,
    },
    hints: [
      'Datas neste banco são textos no formato ano-mês-dia, então dá para comparar com < e >.',
      '"Até" inclui o próprio dia: use <= (menor ou igual).',
      "SELECT ingrediente, validade FROM geladeira WHERE validade <= '...'",
    ],
  },
  {
    id: 'day1-most-expensive',
    story: 'Fim do expediente: vamos cuidar do caixa.',
    objective:
      'Mostre ingrediente e preco_custo dos 3 ingredientes mais caros, do mais caro para o mais barato.',
    goal: {
      type: 'query',
      referenceSql:
        'SELECT ingrediente, preco_custo FROM geladeira ORDER BY preco_custo DESC LIMIT 3',
      isOrderRelevant: true,
    },
    hints: [
      'ORDER BY coloca as linhas em ordem e LIMIT corta a lista.',
      'DESC ordena do maior para o menor. Sem ele, a ordem é do menor para o maior.',
      'SELECT ingrediente, preco_custo FROM geladeira ORDER BY preco_custo ... LIMIT ...',
    ],
  },
]
