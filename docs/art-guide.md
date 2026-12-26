# Guia da arte do Chef SQL

Este guia explica como a arte do jogo é feita, onde está cada coisa e como mudar ou criar um desenho. Ele foi escrito para quem está fazendo um jogo web pela primeira vez.

## 1. Veja a arte funcionando

Você precisa do [Node.js](https://nodejs.org) 22.12 ou mais novo e do Git instalados.

1. Abra o terminal na pasta do projeto. Se ainda não tem o projeto no computador, baixe com `git clone https://github.com/Washington-coder/ChefSql.git` e entre na pasta com `cd ChefSql`.
2. Baixe a versão mais nova: `git pull`.
3. Instale as dependências: `npm install`.
4. Ligue o servidor local: `npm run dev`.
5. Abra <http://localhost:5173/art-demo.html> no navegador.

A página de demonstração tem três partes:

- **Cena:** é a mesma cena do jogo, com clientes de exemplo. Os botões trocam o dia e tocam a reação da cozinha a cada comando.
- **Galeria:** mostra todos os pratos, ingredientes e ícones. Cada grupo tem um link: [`#dishes`](http://localhost:5173/art-demo.html#dishes), [`#foods`](http://localhost:5173/art-demo.html#foods) e [`#icons`](http://localhost:5173/art-demo.html#icons).
- **Artes conceituais:** mostra as imagens de `docs/concept-art`. São os estudos da primeira versão do visual, guardados como referência.

Essa página existe só para testes. Ela não entra na versão publicada do jogo (`npm run build`).

## 2. Os desenhos são texto, não imagens

Cada desenho é uma lista de linhas. Cada letra é um pixel, e a letra diz a cor. O ponto é transparente. Este é o tomate:

```ts
tomato: [
  '...G.G...',
  '..GGGGG..',
  '.rrrGrrr.',
  'rrrrrrrrr',
  // ...
],
```

As letras e suas cores estão em `PIXEL_COLORS`, no arquivo [`colors.ts`](../src/game/art/colors.ts). As principais:

| Letra     | Cor                     | Letra     | Cor                    |
| --------- | ----------------------- | --------- | ---------------------- |
| `r` / `R` | vermelho claro e escuro | `w` / `W` | branco e sombra        |
| `g` / `G` | verde claro e escuro    | `y` / `Y` | amarelo claro e escuro |
| `b` / `B` | dourado claro e escuro  | `m` / `n` | marrom escuro e claro  |
| `o`       | laranja                 | `v`       | roxo                   |
| `p`       | rosa                    | `c`       | azul claro             |

Vantagens: não há imagens para baixar, o desenho fica nítido em qualquer tela e mudar um pixel é trocar uma letra.

## 3. Onde está cada coisa

| Arquivo                                                                 | O que tem                                                        |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [`src/game/art/dishes.ts`](../src/game/art/dishes.ts)                   | Os 18 pratos. O mesmo desenho serve o pedido, a bandeja e a mesa |
| [`src/game/art/foods.ts`](../src/game/art/foods.ts)                     | Os 32 ingredientes                                               |
| [`src/game/art/icons.ts`](../src/game/art/icons.ts)                     | Ícones dos comandos, dica, relógio e estrelas                    |
| [`src/game/art/characters.ts`](../src/game/art/characters.ts)           | Peças do chef, do fornecedor, do garçom e dos clientes           |
| [`src/game/art/colors.ts`](../src/game/art/colors.ts)                   | Cores das letras, dos humores e de cada dia                      |
| [`src/game/scene/drawBackdrops.ts`](../src/game/scene/drawBackdrops.ts) | O fundo de cada dia                                              |
| [`src/game/scene/drawKitchen.ts`](../src/game/scene/drawKitchen.ts)     | Cozinha: geladeira, fogão, panela, lixeira e bancada             |
| [`src/game/scene/drawPeople.ts`](../src/game/scene/drawPeople.ts)       | Monta os personagens a partir das peças                          |
| [`src/game/scene/drawObjects.ts`](../src/game/scene/drawObjects.ts)     | Mesa, cadeira, caixa, pedido, paciência e etiqueta de número     |
| [`src/game/scene/sceneLayout.ts`](../src/game/scene/sceneLayout.ts)     | Posição de cada elemento                                         |
| [`src/game/scene/chefActions.ts`](../src/game/scene/chefActions.ts)     | Animações de `SELECT`, contas, `GROUP BY`, `JOIN`, erro e acerto |
| [`src/game/scene/stockActions.ts`](../src/game/scene/stockActions.ts)   | Animações de `INSERT`, `UPDATE` e `DELETE`                       |
| [`src/game/scene/dishDelivery.ts`](../src/game/scene/dishDelivery.ts)   | O garçom leva o prato até a mesa                                 |
| [`public/assets/fonts`](../public/assets/fonts)                         | As fontes Jersey 10, Figtree e JetBrains Mono (licença OFL)      |

## 4. Como mudar ou criar um desenho

### Um prato ou ingrediente

1. Abra `dishes.ts` ou `foods.ts` e copie um desenho parecido.
2. Dê um nome em inglês, com hífens, e troque as letras. Todas as linhas precisam ter o mesmo tamanho. Pratos têm cerca de 14×10 pixels, e ingredientes, 10×9.
3. Ligue o nome usado no banco ao desenho, em [`dishSprites.ts`](../src/game/scene/dishSprites.ts) ou [`ingredientSprites.ts`](../src/game/scene/ingredientSprites.ts).
4. Rode `npm test`. Ele avisa se uma linha tem tamanho diferente, se falta a cor de uma letra ou se algum prato ou ingrediente dos quatro dias ficou sem desenho.
5. Confira na página de demonstração. O desenho novo já aparece na galeria.

### Uma cor do cenário

Mude `DAY_PALETTES`, em `colors.ts`. Cada dia tem uma cor dominante, e o fundo inteiro usa tons dela.

### Uma animação

As animações são escritas como uma receita, de cima para baixo. `animate` leva um valor até outro no tempo pedido, e `await` espera terminar:

```ts
await stage.timeline.animate(state, { fridgeOpening: 1 }, 0.35, 'back')
await stage.toss(item, POT_POSITION.x, POT_POSITION.y, { height: 14, duration: 0.45 })
stage.shakePot()
```

O último texto é o jeito do movimento: `smooth` começa e termina devagar, `back` passa um pouco do ponto e volta, `spring` balança como uma mola.

Um movimento novo toma o lugar do antigo na mesma propriedade, e quem esperava pelo antigo com `await` não continua. Por isso, só use `await` em um movimento que nada mais interrompe.

### Como fazer isso com o Claude Code

O projeto tem uma skill, um roteiro que o Claude Code segue, para incorporar arte. Digite `/add-art` e o que você quer, com ou sem uma imagem de referência:

```text
/add-art um prato novo: pizza de muçarela, com uma fatia separada
```

Ele desenha, liga o nome do banco, roda a validação, atualiza este guia e devolve o link da demonstração. O roteiro fica em [`.claude/skills/add-art/SKILL.md`](../.claude/skills/add-art/SKILL.md).

## 5. O que a cozinha faz em cada momento

| O que aconteceu                | O que a cena mostra                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| `SELECT`                       | O chef tira ingredientes da geladeira. Com `WHERE` ou `LIMIT`, só ficam os que a consulta encontrou |
| `COUNT`, `SUM` e outras contas | Ele aponta mesa por mesa, e o resultado aparece em uma etiqueta quando é um número inteiro          |
| `GROUP BY`                     | Bolinhas espalhadas se juntam em um monte por grupo                                                 |
| `INNER JOIN`                   | Um prato e um ingrediente se ligam e viram um só                                                    |
| `INSERT`                       | No Dia 3, o fornecedor traz a caixa. Nos outros, o chef guarda na geladeira                         |
| `UPDATE`                       | No Dia 3, a etiqueta vai da quantidade antiga à nova. Nos outros, itens caem sobre o chef           |
| `DELETE`                       | Os itens apagados voam para a lixeira                                                               |
| Erro ou resposta errada        | A panela solta fumaça escura, e o chef balança a cabeça                                             |
| Resposta certa                 | O chef comemora, e o garçom entrega o prato                                                         |

Quem pede menos movimento no sistema operacional vê a cena parada, já no estado final.

## 6. O que foi decidido no visual

- **Estilo:** pixel art minimalista. Sem contorno, com dois tons por peça e só o detalhe necessário para reconhecer.
- **Cores:** um tom dominante por dia (amarelo, terracota, verde e roxo). A cor forte sobra para comida, pedidos e pessoas.
- **Movimento:** cada corpo é montado em peças, e cada peça se move sozinha, recalculada a cada quadro da tela.
- **Chef:** homem de bigode, com avental laranja. É o jogador.
- **Cena:** restaurante de perfil, com a cozinha atrás da bancada e as mesas encostadas na parede. São 3 mesas no quiosque e 4 nos Dias 2 e 4. As outras esperam em uma lista abaixo da cena.
- **Missão:** uma faixa clara fixa no topo da tela, com o rosto do chef.
- **Garçom:** de boné verde. Ele só entrega a comida.
- **Informações sobre os clientes:** um rosto, uma barra fina e um balão com o pedido. Balão dourado significa cliente VIP.
- **Mapa das tabelas:** sempre mostra a cardinalidade (1 ou N) de cada ligação.
- **Escala:** a cena tem no mínimo 320×108 pixels de arte, cresce para os lados e só amplia por números inteiros.
- **Textos:** missão, editor e tabelas são HTML, para continuarem nítidos e acessíveis.

## 7. Se algo der errado

| Problema                                | Causa mais comum                                                                   |
| --------------------------------------- | ---------------------------------------------------------------------------------- |
| O desenho sai torto                     | Uma linha tem mais ou menos letras que as outras                                   |
| Falta um pedaço do desenho              | A letra não existe em `PIXEL_COLORS`                                               |
| Erro `Dish "..." has no sprite`         | O prato não está em `dishSprites.ts`, ou o nome tem outro acento                   |
| O chef para de reagir                   | Uma animação espera (`await`) um movimento que outra interrompeu                   |
| Letras comuns no lugar da fonte do jogo | O site está em uma subpasta. Os caminhos começam em `/assets`, na raiz do endereço |
