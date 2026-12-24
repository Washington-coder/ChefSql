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

// Valem para todos os dias: Batata e Alho existem em todos os seeds, e o id 1 de clientes também.
export const RECIPE_EXAMPLES: ExampleQuery[] = [
  {
    label: '1. Criar o prato',
    sql: "INSERT INTO receitas (nome_prato, ingrediente_necessario, quantidade_necessaria) VALUES\n  ('Batata do chef', 'Batata', 3),\n  ('Batata do chef', 'Alho', 1);",
  },
  {
    label: '2. Pôr no pedido da mesa 1',
    sql: "INSERT INTO pedidos (mesa_id, prato_pedido, prioridade) VALUES (1, 'Batata do chef', 'VIP');",
  },
  {
    label: '3. Ver se há estoque para o cardápio',
    sql: 'SELECT r.nome_prato, g.ingrediente, r.quantidade_necessaria, g.quantidade\nFROM receitas r\nINNER JOIN geladeira g ON g.ingrediente = r.ingrediente_necessario\nORDER BY r.nome_prato;',
  },
]
