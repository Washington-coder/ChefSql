-- Dia 2 — Horário de pico (restaurante médio)
-- Data de referência do jogo: 2026-10-24 (fixa, para manter os testes determinísticos)
-- Salão cheio: cada status tem uma quantidade diferente de mesas, e o total de pessoas
-- é diferente do total de mesas, para COUNT e SUM não darem o mesmo resultado.

INSERT INTO geladeira
  (id, ingrediente,          quantidade, validade,     categoria,  preco_custo) VALUES
  (1,  'Frango',             18,         '2026-10-27', 'carnes',    12.5),
  (2,  'Carne moída',        14,         '2026-10-26', 'carnes',    18.9),
  (3,  'Filé mignon',        10,         '2026-10-27', 'carnes',    79.9),
  (4,  'Camarão',            9,          '2026-10-25', 'carnes',    64.9),
  (5,  'Alface',             16,         '2026-10-28', 'vegetais',   4.5),
  (6,  'Tomate',             25,         '2026-10-29', 'vegetais',   6.2),
  (7,  'Cebola',             22,         '2026-11-08', 'vegetais',   3.8),
  (8,  'Batata',             40,         '2026-11-15', 'vegetais',   5.9),
  (9,  'Cogumelo',           12,         '2026-10-28', 'vegetais',  24.0),
  (10, 'Limão',              30,         '2026-11-02', 'vegetais',   1.9),
  (11, 'Alho',               15,         '2026-12-01', 'temperos',   2.4),
  (12, 'Manjericão',         8,          '2026-10-27', 'temperos',   7.5),
  (13, 'Pimenta-do-reino',   6,          '2027-04-10', 'temperos',  14.0);

INSERT INTO clientes (id, mesa, status,      numero_pessoas, horario_chegada) VALUES
  (1,  1,  'esperando', 2, '19:40'),
  (2,  2,  'comendo',   4, '19:05'),
  (3,  3,  'irritado',  3, '18:45'),
  (4,  4,  'esperando', 5, '19:42'),
  (5,  5,  'comendo',   2, '19:10'),
  (6,  6,  'esperando', 1, '19:48'),
  (7,  7,  'irritado',  6, '18:50'),
  (8,  8,  'comendo',   3, '19:15'),
  (9,  9,  'esperando', 4, '19:50'),
  (10, 10, 'comendo',   2, '19:20'),
  (11, 11, 'irritado',  2, '18:55'),
  (12, 12, 'esperando', 3, '19:55');

INSERT INTO pedidos (id, mesa_id, prato_pedido,             prioridade) VALUES
  (1,  1,  'Frango grelhado',        'normal'),
  (2,  2,  'Filé ao molho',          'VIP'),
  (3,  3,  'Hambúrguer artesanal',   'normal'),
  (4,  3,  'Suco de limão',          'normal'),
  (5,  4,  'Frango grelhado',        'normal'),
  (6,  5,  'Camarão ao alho',        'VIP'),
  (7,  6,  'Salada da casa',         'normal'),
  (8,  7,  'Hambúrguer artesanal',   'VIP'),
  (9,  7,  'Suco de limão',          'normal'),
  (10, 8,  'Filé ao molho',          'normal'),
  (11, 9,  'Frango grelhado',        'normal'),
  (12, 10, 'Salada da casa',         'normal'),
  (13, 11, 'Camarão ao alho',        'normal'),
  (14, 12, 'Hambúrguer artesanal',   'normal');

INSERT INTO receitas (id, nome_prato,               ingrediente_necessario, quantidade_necessaria) VALUES
  (1,  'Frango grelhado',        'Frango',           2),
  (2,  'Frango grelhado',        'Batata',           2),
  (3,  'Filé ao molho',          'Filé mignon',      1),
  (4,  'Filé ao molho',          'Cogumelo',         3),
  (5,  'Filé ao molho',          'Pimenta-do-reino', 1),
  (6,  'Hambúrguer artesanal',   'Carne moída',      2),
  (7,  'Hambúrguer artesanal',   'Cebola',           1),
  (8,  'Hambúrguer artesanal',   'Alface',           1),
  (9,  'Camarão ao alho',        'Camarão',          3),
  (10, 'Camarão ao alho',        'Alho',             2),
  (11, 'Salada da casa',         'Alface',           2),
  (12, 'Salada da casa',         'Tomate',           2),
  (13, 'Salada da casa',         'Manjericão',       1),
  (14, 'Suco de limão',          'Limão',            2);
