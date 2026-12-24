# Jogo para praticar SQL como joguinho de navegador

“tenho uma ideia melhor, no game nos controlaremos um chefe de cozinha que precisa gerenciar um restaurante. Nele ele serão dados vários desafios onde ele pode criar uma comida, consultar a geladeira, consultar o armazém, ver quantas pessoas estão no restaurante e etc. Me de mais ideias sobre esse enredo que estou criando”

Essa mudança de tema é fantástica! O universo da culinária se encaixa perfeitamente na lógica de banco de dados, porque uma cozinha profissional é pura gestão de inventário, fluxos e dados estruturados. Em vez de comandos abstratos, o jogador usa SQL para resolver problemas reais e dinâmicos de uma rotina caótica.

Aqui estão várias ideias expandidas para o enredo, mecânicas e tabelas para transformar o seu jogo de chefe de cozinha em uma experiência viciante:

---

## **1. A Estrutura do Seu Mundo (As Tabelas)**

Para o jogador interagir com o restaurante, o banco de dados do jogo pode ter as seguintes tabelas visíveis na tela:

- `geladeira` / `armazem`: Colunas como `id`, `ingrediente`, `quantidade`, `validade`, `categoria` (carnes, vegetais, temperos), `preco_custo`.
- `clientes`: Colunas como `id`, `mesa`, `status` (esperando, comendo, irritado), `numero_pessoas`, `horario_chegada`.
- `pedidos`: Colunas como `id`, `mesa_id`, `prato_pedido`, `prioridade` (VIP ou normal).
- `receitas`: Colunas como `id`, `nome_prato`, `ingrediente_necessario`, `quantidade_necessaria`.

---

## **2. Ideias de Enredo e Missões por Nível (A Progressão Pedagógica)**

Você pode dividir o enredo em "Dias de Trabalho" ou "Fases da Carreira" (começando em um quiosque casual de rua até virar o Chef de um restaurante sofisticado). Cada fase introduz um comando SQL que resolve um problema narrativo.

## **Dia 1: O Turno de Abertura (Foco em `SELECT`, `WHERE` e `LIMIT`)**

- **O Contexto:** O restaurante acabou de abrir, e os primeiros clientes estão sentando.
- **Desafio 1 (Checar estoque):** *"Chefe, precisamos saber se temos tomates suficientes na geladeira!"*
    - *SQL do jogador:* `SELECT quantidade FROM geladeira WHERE ingrediente = 'tomate';`
- **Desafio 2 (Desperdício zero):** O ajudante avisa que alguns itens estão vencendo hoje. *"Encontre o ingrediente mais antigo da geladeira para usarmos agora."*
    - *SQL do jogador:* `SELECT ingrediente FROM geladeira ORDER BY validade ASC LIMIT 1;`

## **Dia 2: O Horário de Pico (Foco em Funções de Agregação - `COUNT`, `SUM`, `GROUP BY`)**

- **O Contexto:** O salão lotou no almoço de domingo. O caos está instalado.
- **Desafio 3 (Controle de Salão):** *"Quantas pessoas no total estão sentadas no restaurante agora para sabermos se o espaço deu conta?"*
    - *SQL do jogador:* `SELECT SUM(numero_pessoas) FROM clientes WHERE status = 'esperando' OR status = 'comendo';`
- **Desafio 4 (Gerenciamento de Crise):** Alguns clientes estão esperando há muito tempo e podem ir embora sem pagar. *"Ache as mesas que estão esperando há mais de 20 minutos e que têm status 'irritado' para priorizarmos o prato deles."*
    - *SQL do jogador:* `SELECT mesa FROM clientes WHERE status = 'irritado';`

## **Dia 3: O Fornecedor Chegou (Foco em Modificar Dados - `INSERT`, `UPDATE`, `DELETE`)**

- **O Contexto:** O caminhão de entregas chegou com novos ingredientes, e alguns pratos antigos saíram do cardápio.
- **Desafio 5 (Abastecer o Armazém):** *"Chegaram 50kg de arroz. Atualize o estoque do armazém."*
    - *SQL do jogador:* `UPDATE armazem SET quantidade = quantidade + 50 WHERE ingrediente = 'arroz';`
- **Desafio 6 (Limpeza de cardápio):** *"O cliente reclamou que o peixe estragou! Jogue fora todos os peixes com validade vencida antes que alguém passe mal!"*
    - *SQL do jogador:* `DELETE FROM geladeira WHERE ingrediente = 'peixe' AND validade < '2026-09-15';`

## **Dia 4: O Banquete de Casamento (O Chefão Final - `INNER JOIN`)**

- **O Contexto:** Um grande evento fechou o restaurante. O jogador precisa cruzar os pedidos das mesas com as receitas para saber exatamente o que cozinhar.
- **Desafio 7 (Combinar Dados):** *"Chefe, a mesa 5 fez um pedido, mas o ajudante esqueceu quais ingredientes vão naquele prato. Junte a tabela de pedidos com a de receitas para listar os ingredientes necessários para a mesa 5."*
    - *SQL do jogador:*
        
        ```sql
        SELECT r.ingrediente_necessarioFROM pedidos pINNERJOIN receitas rON p.prato_pedido = r.nome_pratoWHERE p.mesa_id =5;
        ```
        

---

## **3. Mecânicas de Gamificação para Deixar Divertido**

Para o jogo não parecer apenas um terminal de texto, adicione elementos visuais e de gameplay:

- **Barra de Paciência dos Clientes:** Se o jogador demorar muito para digitar o SQL correto, o status do cliente na tabela muda de `esperando` para `irritado` (muda a cor da linha na tela para vermelho), diminuindo a pontuação final da fase.
- **Visualização Dinâmica da Cozinha:** No topo da tela, uma animação simples em 2D pixel art ou cartoon. Quando o jogador roda um `DELETE` com sucesso, mostra o bonequinho do chefe jogando itens no lixo. Quando roda um `SELECT`, o chefe abre a porta da geladeira e ela brilha.
- **Modo Sandbox ("Criar Comida"):** Um modo livre onde o jogador pode rodar comandos para inventar suas próprias receitas combinando ingredientes do estoque, gerando novos itens para o menu.

O que você acha dessa dinâmica de urgência na cozinha com o humor das falas dos ajudantes e clientes? Se quiser dar o próximo passo, o que prefere estruturar agora:

- A **modelagem exata das tabelas** em SQL para popular o seu banco inicial de testes?
- O design de como seria a **divisão visual da tela** (onde fica o jogo, as tabelas e o editor)?