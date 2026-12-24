-- Dia 4 — Banquete (restaurante sofisticado)
-- Data de referência do jogo: 2026-10-26 (fixa, para manter os testes determinísticos)
-- Há receitas que ninguém pediu e uma mesa sem pedido: o INNER JOIN precisa deixá-las de fora.

INSERT INTO geladeira
  (id, ingrediente,          quantidade, validade,     categoria,  preco_custo) VALUES
  (1,  'Filé mignon',        12,         '2026-10-30', 'carnes',    79.9),
  (2,  'Salmão',             10,         '2026-10-28', 'carnes',    98.0),
  (3,  'Lagosta',            4,          '2026-10-27', 'carnes',   180.0),
  (4,  'Pato',               5,          '2026-10-31', 'carnes',    72.0),
  (5,  'Aspargo',            20,         '2026-10-30', 'vegetais',  28.0),
  (6,  'Cogumelo',           18,         '2026-10-29', 'vegetais',  24.0),
  (7,  'Batata',             35,         '2026-11-15', 'vegetais',   5.9),
  (8,  'Laranja',            22,         '2026-11-06', 'vegetais',   4.2),
  (9,  'Limão-siciliano',    16,         '2026-11-04', 'vegetais',   6.8),
  (10, 'Trufa negra',        2,          '2026-10-29', 'temperos', 450.0),
  (11, 'Açafrão',            3,          '2027-02-01', 'temperos', 220.0),
  (12, 'Alecrim',            9,          '2026-11-02', 'temperos',   5.5),
  (13, 'Alho',               14,         '2026-12-01', 'temperos',   2.4);

INSERT INTO clientes (id, mesa, status,      numero_pessoas, horario_chegada) VALUES
  (1, 1, 'esperando', 4, '20:05'),
  (2, 2, 'esperando', 2, '20:10'),
  (3, 3, 'comendo',   6, '19:30'),
  (4, 4, 'esperando', 8, '20:00'),
  (5, 5, 'irritado',  2, '19:15'),
  (6, 6, 'esperando', 3, '20:20');

INSERT INTO pedidos (id, mesa_id, prato_pedido,              prioridade) VALUES
  (1, 1, 'Salmão ao limão',         'normal'),
  (2, 1, 'Risoto de açafrão',       'normal'),
  (3, 2, 'Filé trufado',            'VIP'),
  (4, 3, 'Pato com laranja',        'normal'),
  (5, 3, 'Salmão ao limão',         'normal'),
  (6, 4, 'Lagosta grelhada',        'VIP'),
  (7, 4, 'Filé trufado',            'VIP'),
  (8, 5, 'Risoto de açafrão',       'normal');

INSERT INTO receitas (id, nome_prato,                ingrediente_necessario, quantidade_necessaria) VALUES
  (1,  'Salmão ao limão',         'Salmão',          1),
  (2,  'Salmão ao limão',         'Limão-siciliano', 2),
  (3,  'Salmão ao limão',         'Aspargo',         3),
  (4,  'Risoto de açafrão',       'Açafrão',         1),
  (5,  'Risoto de açafrão',       'Cogumelo',        4),
  (6,  'Filé trufado',            'Filé mignon',     1),
  (7,  'Filé trufado',            'Trufa negra',     1),
  (8,  'Filé trufado',            'Batata',          2),
  (9,  'Pato com laranja',        'Pato',            1),
  (10, 'Pato com laranja',        'Laranja',         2),
  (11, 'Pato com laranja',        'Alecrim',         1),
  (12, 'Lagosta grelhada',        'Lagosta',         1),
  (13, 'Lagosta grelhada',        'Alho',            2),
  (14, 'Batata rústica',          'Batata',          3),
  (15, 'Batata rústica',          'Alecrim',         1),
  (16, 'Aspargos na brasa',       'Aspargo',         5);
