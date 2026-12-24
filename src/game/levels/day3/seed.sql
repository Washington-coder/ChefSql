-- Dia 3 — Fornecedor (estoque)
-- Data de referência do jogo: 2026-10-25 (fixa, para manter os testes determinísticos)
-- Há itens vencidos (validade anterior à data de referência) e um que vence no próprio
-- dia, que ainda não está vencido: ele separa quem usa < de quem usa <= no DELETE.

INSERT INTO geladeira
  (id, ingrediente,          quantidade, validade,     categoria,  preco_custo) VALUES
  (1,  'Frango',             4,          '2026-10-28', 'carnes',    12.5),
  (2,  'Carne moída',        3,          '2026-10-23', 'carnes',    18.9),
  (3,  'Linguiça',           6,          '2026-11-03', 'carnes',    22.0),
  (4,  'Peixe branco',       2,          '2026-10-24', 'carnes',    42.0),
  (5,  'Alface',             5,          '2026-10-22', 'vegetais',   4.5),
  (6,  'Tomate',             11,         '2026-10-25', 'vegetais',   6.2),
  (7,  'Cebola',             14,         '2026-11-08', 'vegetais',   3.8),
  (8,  'Batata',             30,         '2026-11-15', 'vegetais',   5.9),
  (9,  'Ovo caipira',        24,         '2026-11-06', 'carnes',     1.2),
  (10, 'Cenoura',            9,          '2026-11-01', 'vegetais',   4.1),
  (11, 'Alho',               7,          '2026-12-01', 'temperos',   2.4),
  (12, 'Salsinha',           3,          '2026-10-21', 'temperos',   3.0),
  (13, 'Cebolinha',          6,          '2026-10-29', 'temperos',   3.0),
  (14, 'Orégano',            5,          '2027-06-30', 'temperos',   9.5);

INSERT INTO clientes (id, mesa, status,      numero_pessoas, horario_chegada) VALUES
  (1, 1, 'esperando', 2, '12:05'),
  (2, 2, 'comendo',   3, '11:40'),
  (3, 3, 'esperando', 4, '12:10'),
  (4, 4, 'comendo',   2, '11:50'),
  (5, 5, 'irritado',  1, '11:20'),
  (6, 6, 'esperando', 2, '12:15');

INSERT INTO pedidos (id, mesa_id, prato_pedido,          prioridade) VALUES
  (1, 1, 'Omelete de ervas',    'normal'),
  (2, 2, 'Frango com legumes',  'normal'),
  (3, 3, 'Linguiça acebolada',  'VIP'),
  (4, 4, 'Omelete de ervas',    'normal'),
  (5, 5, 'Purê da casa',        'normal'),
  (6, 5, 'Frango com legumes',  'normal'),
  (7, 6, 'Linguiça acebolada',  'normal');

INSERT INTO receitas (id, nome_prato,            ingrediente_necessario, quantidade_necessaria) VALUES
  (1,  'Omelete de ervas',    'Ovo caipira', 3),
  (2,  'Omelete de ervas',    'Cebolinha',   1),
  (3,  'Omelete de ervas',    'Orégano',     1),
  (4,  'Frango com legumes',  'Frango',      1),
  (5,  'Frango com legumes',  'Cenoura',     2),
  (6,  'Frango com legumes',  'Batata',      2),
  (7,  'Linguiça acebolada',  'Linguiça',    2),
  (8,  'Linguiça acebolada',  'Cebola',      2),
  (9,  'Purê da casa',        'Batata',      4),
  (10, 'Purê da casa',        'Alho',        1);
