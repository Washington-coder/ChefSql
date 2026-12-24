import type { StateAssertion } from '../../engine/evaluator'
import type { Mission } from '../mission'

// Impede que a resposta certa venha junto com uma alteração nas outras tabelas.
const OTHER_TABLES_UNTOUCHED: StateAssertion = {
  sql: 'SELECT (SELECT COUNT(*) FROM clientes), (SELECT COUNT(*) FROM pedidos), (SELECT COUNT(*) FROM receitas)',
  expectedRows: [[6, 7, 10]],
}

// A soma do estoque denuncia um UPDATE ou DELETE sem WHERE, que mexeria em outros ingredientes.
function expectStock(itemCount: number, totalQuantity: number): StateAssertion {
  return {
    sql: 'SELECT COUNT(*), SUM(quantidade) FROM geladeira',
    expectedRows: [[itemCount, totalQuantity]],
  }
}

export const DAY3_MISSIONS: Mission[] = [
  {
    id: 'day3-insert-broccoli',
    story: 'O fornecedor chegou com uma novidade: brócolis fresquinho!',
    objective:
      "Registre na geladeira: ingrediente 'Brócolis', quantidade 20, validade '2026-11-02', categoria 'vegetais', preco_custo 7.5.",
    goal: {
      type: 'mutation',
      assertions: [
        {
          sql: "SELECT quantidade, validade, categoria, preco_custo FROM geladeira WHERE ingrediente = 'Brócolis'",
          expectedRows: [[20, '2026-11-02', 'vegetais', 7.5]],
        },
        expectStock(15, 149),
        OTHER_TABLES_UNTOUCHED,
      ],
    },
    hints: [
      'INSERT INTO cria uma linha nova. O id é preenchido sozinho se você não o citar.',
      'Liste as colunas e depois os valores na mesma ordem. Textos e datas vão entre aspas; números, não.',
      "INSERT INTO geladeira (ingrediente, quantidade, validade, categoria, preco_custo) VALUES ('Brócolis', 20, ...)",
    ],
  },
  {
    id: 'day3-restock-potatoes',
    story: 'Ele também trouxe um saco com 50 batatas.',
    objective: "Some 50 à quantidade do ingrediente 'Batata'. Os outros não mudam.",
    goal: {
      type: 'mutation',
      assertions: [
        {
          sql: "SELECT quantidade FROM geladeira WHERE ingrediente = 'Batata'",
          expectedRows: [[80]],
        },
        expectStock(15, 199),
        OTHER_TABLES_UNTOUCHED,
      ],
    },
    hints: [
      'UPDATE muda linhas que já existem. SET diz qual coluna muda.',
      'Você pode usar o valor atual na conta: quantidade = quantidade + 50.',
      "Não esqueça o WHERE, senão tudo muda: UPDATE geladeira SET quantidade = quantidade + 50 WHERE ingrediente = '...'",
    ],
  },
  {
    id: 'day3-use-eggs',
    story: 'Saíram duas omeletes, e cada uma leva 3 ovos.',
    objective: "Tire 6 da quantidade do ingrediente 'Ovo caipira'.",
    goal: {
      type: 'mutation',
      assertions: [
        {
          sql: "SELECT quantidade FROM geladeira WHERE ingrediente = 'Ovo caipira'",
          expectedRows: [[18]],
        },
        expectStock(15, 193),
        OTHER_TABLES_UNTOUCHED,
      ],
    },
    hints: [
      'É parecido com o pedido anterior, mas agora o estoque diminui.',
      'Use a subtração dentro do SET: quantidade = quantidade - 6.',
      "UPDATE geladeira SET quantidade = quantidade - 6 WHERE ingrediente = '...'",
    ],
  },
  {
    id: 'day3-delete-expired',
    story: 'Que cheiro é esse? Hoje é 2026-10-25 e há comida vencida na geladeira!',
    objective:
      'Remova tudo que venceu antes de hoje. O que vence hoje ainda está bom e deve ficar.',
    goal: {
      type: 'mutation',
      assertions: [
        {
          sql: "SELECT COUNT(*) FROM geladeira WHERE validade < '2026-10-25'",
          expectedRows: [[0]],
        },
        expectStock(11, 180),
        OTHER_TABLES_UNTOUCHED,
      ],
    },
    hints: [
      'DELETE FROM apaga linhas. Sem WHERE, ele apagaria a geladeira inteira!',
      'Venceu "antes de hoje" quer dizer validade menor (<) que a data de hoje.',
      "DELETE FROM geladeira WHERE validade < '...'",
    ],
  },
]
