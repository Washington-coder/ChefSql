# Guia da arte do Chef SQL

Este guia explica o que já foi desenhado, onde está cada arquivo e como usar tudo no jogo. Ele foi escrito para quem nunca colocou sprites em um jogo web.

## 1. Veja a arte funcionando

Você precisa do [Node.js](https://nodejs.org) 22.12 ou mais novo e do Git instalados.

1. Abra o terminal na pasta do projeto. Se ainda não tem o projeto no computador, baixe com `git clone https://github.com/Washington-coder/ChefSql.git` e entre na pasta com `cd ChefSql`.
2. Baixe a versão mais nova: `git pull`.
3. Instale as dependências: `npm install`.
4. Ligue o servidor local: `npm run dev`.
5. Abra <http://localhost:5173/art-demo.html> no navegador.

A página de demonstração tem três partes:

- **Cena montada:** os botões trocam o dia, tocam cada animação do chef e fazem o garçom entregar um prato. Para repetir a entrega, clique de novo em "Dia 2".
- **Galeria de sprites:** mostra tudo o que está no `sprites.json`. Escolha uma folha para ver cada animação tocando, cada desenho com seu nome e a folha inteira com os quadros numerados. Clique em uma animação para vê-la do começo. Cada folha tem um link próprio, como <http://localhost:5173/art-demo.html#waiter>.
- **Artes conceituais:** mostra as imagens de `docs/concept-art`.

A galeria e as artes conceituais são automáticas: uma arte nova aparece sem mexer no código.

Essa página existe só para testes. Ela não entra na versão publicada do jogo (`npm run build`).

## 2. Três palavras que você vai encontrar

- **Sprite:** um desenho do jogo, como o chef ou um prato.
- **Folha de sprites (spritesheet):** uma única imagem com vários desenhos do mesmo tamanho, lado a lado. Cada desenho é um **quadro**, contado a partir do zero, da esquerda para a direita e de cima para baixo.
- **Animação:** uma sequência de quadros mostrados rápido, como em um desenho animado.

O arquivo `sprites.json` diz ao jogo o tamanho dos quadros de cada folha e onde começa e termina cada animação. Você não precisa decorar números: usa os nomes.

## 3. Onde está cada coisa

| Pasta ou arquivo                                                    | O que tem                                                 |
| ------------------------------------------------------------------- | --------------------------------------------------------- |
| [`public/assets/sprites`](../public/assets/sprites)                 | Personagens, pratos, mesas, ícones e o `sprites.json`     |
| [`public/assets/scenes`](../public/assets/scenes)                   | O fundo e a bancada de cada dia                           |
| [`public/assets/fonts`](../public/assets/fonts)                     | A fonte Press Start 2P                                    |
| [`src/game/scene/artAssets.ts`](../src/game/scene/artAssets.ts)     | Código que carrega a arte e registra as animações         |
| [`src/game/scene/sceneLayout.ts`](../src/game/scene/sceneLayout.ts) | Posição de cada elemento e quem aparece na frente de quem |
| [`src/demo/artDemo.ts`](../src/demo/artDemo.ts)                     | A cena da demonstração, um exemplo completo para copiar   |
| [`src/demo/spriteGallery.ts`](../src/demo/spriteGallery.ts)         | A galeria de sprites da demonstração                      |
| [`docs/concept-art`](concept-art)                                   | Artes conceituais: mostram como a tela deve ficar         |

As artes conceituais são só referência. O jogo usa apenas o que está em `public/assets`.

### Personagens e suas animações

Todos usam quadros de 64×64 pixels. O nome completo de uma animação é `folha/animação`, por exemplo `chef/select`.

| Folha                                     | Animações                                                                                |
| ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| `chef`                                    | `idle`, `walk`, `select`, `insert`, `update`, `delete`, `join`, `error`, `success`       |
| `waiter` (garçom)                         | `idle`, `carry` (levando), `deliver` (servindo), `return` (voltando com a bandeja vazia) |
| `seated-customer-1` a `seated-customer-7` | `calm`, `waiting`, `angry`, `eating`, `served` (recebeu o prato)                         |
| `customer-1` a `customer-7` (em pé)       | `walk`, `waiting`, `eating`, `angry`, `success`                                          |
| `supplier` (fornecedor)                   | `idle`, `walk`, `talk`, `deliver`                                                        |

O garçom e os clientes sentados olham para a direita. Para olharem para a esquerda, use `setFlipX(true)`.

### Objetos e ícones

| Folha             | Quadro (pixels) | Conteúdo                                                                                     |
| ----------------- | --------------- | -------------------------------------------------------------------------------------------- |
| `dishes`          | 32×24           | Os 5 pratos, em tamanho grande, para a bancada                                               |
| `dishes-small`    | 24×18           | Os mesmos pratos, para a mesa e a bandeja                                                    |
| `ingredients`     | 16×16           | Os 12 ingredientes do Dia 1                                                                  |
| `tables`          | 32×28           | A mesa de cada dia: `day-1`, `day-2`, `day-4`                                                |
| `table-numbers`   | 8×8             | Números `table-1` a `table-4`                                                                |
| `empty-chair`     | 64×64           | Cadeira vazia, para mesas com um cliente só                                                  |
| `order-bubbles`   | 20×22           | Balão do pedido: `normal` (branco) e `vip` (dourado)                                         |
| `order-icons`     | 12×12           | Ícone simples de cada prato, para dentro do balão                                            |
| `patience-faces`  | 12×12           | Rosto: `eating`, `calm`, `waiting`, `angry`                                                  |
| `patience-bars`   | 36×8            | Barra: `track` (fundo) e o preenchimento `eating`, `calm`, `waiting`, `angry`                |
| `kitchen-objects` | 64×96           | Animações `fridge-open`, `trash-delete` e `stove-cooking`, além de caixas, mesa e prateleira |
| `ui-icons`        | 16×16           | Estrela vazia, metade e cheia                                                                |

Os pratos usam os mesmos nomes em todas as folhas: `steak-and-fries`, `lime-juice`, `shrimp-moqueca`, `caprese-salad` e `craft-burger`.

## 4. Como usar no jogo

O projeto usa o **Phaser**, uma biblioteca que desenha e anima jogos 2D no navegador. Uma tela do Phaser se chama **cena**, e tem dois momentos: `preload()`, que baixa os arquivos, e `create()`, que coloca tudo na tela.

Este é o menor exemplo que funciona:

```ts
import Phaser from 'phaser'
import { createArtAnimations, preloadArt } from './artAssets'
import { CHARACTER_ORIGIN, CHEF_POSITION, DEPTH, SCENE_HEIGHT, SCENE_WIDTH } from './sceneLayout'

class KitchenScene extends Phaser.Scene {
  preload() {
    preloadArt(this, 2) // 2 é o número do dia
  }

  create() {
    createArtAnimations(this)

    this.add.image(0, 0, 'day-2-background').setOrigin(0).setDepth(DEPTH.background)
    this.add.image(0, 0, 'day-2-counter').setOrigin(0).setDepth(DEPTH.counter)

    const chef = this.add
      .sprite(CHEF_POSITION.x, CHEF_POSITION.y, 'chef')
      .setOrigin(CHARACTER_ORIGIN.x, CHARACTER_ORIGIN.y)
      .setDepth(DEPTH.chef)

    chef.play('chef/select')
    chef.once('animationcomplete', () => chef.play('chef/idle'))
  }
}

new Phaser.Game({
  parent: 'scene', // id da <div> onde o jogo aparece
  width: SCENE_WIDTH,
  height: SCENE_HEIGHT,
  zoom: 3,
  pixelArt: true,
  scene: KitchenScene,
})
```

O chef fica atrás da bancada porque o `DEPTH` dele é menor que o dela.

### Qual animação tocar em cada momento

| O que aconteceu no jogo       | O que tocar                                                               |
| ----------------------------- | ------------------------------------------------------------------------- |
| Nada, o jogador está pensando | `chef/idle`, `waiter/idle` e clientes em `calm` ou `waiting`              |
| O jogador rodou um comando    | `chef/select`, `insert`, `update`, `delete` ou `join`, conforme o comando |
| A consulta deu erro           | `chef/error`                                                              |
| A resposta está certa         | `chef/success`, e depois a entrega do garçom                              |
| A paciência acabou            | Clientes em `angry`, com rosto e barra `angry`                            |

A entrega completa (pegar, andar, servir e voltar) está pronta no método `deliverDish` de [`src/demo/artDemo.ts`](../src/demo/artDemo.ts).

### Barra de satisfação

Desenhe o `track` e, por cima, o preenchimento cortado na proporção da paciência, que vai de 0 a 1:

```ts
bar.setCrop(0, 0, Math.round(bar.width * patience), bar.height)
```

## 5. Regras para a arte continuar bonita

- **Amplie só por números inteiros** (2, 3, 4). Com 2,5, os pixels ficam tortos.
- **Mantenha `pixelArt: true`.** Sem isso, o desenho fica borrado.
- **Use as posições na medida original**, de 480×162. O `zoom` amplia tudo junto.
- **Salve imagens novas em PNG**, com fundo transparente. JPG estraga pixel art.
- **Não desenhe textos nas imagens.** O balão da missão, o editor SQL e as tabelas devem ser HTML/React, para continuarem nítidos e acessíveis.

### Como trocar ou criar um sprite

1. Abra a folha em um editor de pixel art, como [Piskel](https://www.piskelapp.com) (gratuito) ou Aseprite.
2. Desenhe sem mudar o tamanho dos quadros. Os pés dos personagens ficam 2 pixels acima da borda de baixo.
3. Salve com o mesmo nome em `public/assets/sprites`.
4. Se criou uma folha ou mudou a quantidade de quadros, atualize o `sprites.json`.
5. Rode `npm test`. Ele avisa se falta um arquivo ou registro, se a imagem não tem transparência, se os quadros não cabem na folha e se um cenário não tem 480×162.
6. Confira na página de demonstração.

### Como fazer isso com o Claude Code

O projeto tem uma skill, um roteiro que o Claude Code segue, para incorporar arte. No Claude Code, digite `/add-art`, o caminho da imagem e o que ela é:

```text
/add-art C:\Users\voce\Downloads\polvo.png polvo cozinheiro, 6 quadros acenando
```

Ele prepara a imagem, registra no `sprites.json`, roda a validação, atualiza este guia e devolve o link da demonstração. A skill para aí: ela não liga a arte às telas do jogo e pede sua confirmação antes do commit. O roteiro fica em [`.claude/skills/add-art/SKILL.md`](../.claude/skills/add-art/SKILL.md).

Se `/add-art` não aparecer na lista, abra uma sessão nova do Claude Code na pasta do projeto.

## 6. O que foi decidido no visual

- **Estilo:** pixel art com personagens cabeçudos, de 32×48 pixels dentro do quadro de 64×64.
- **Chef:** homem de bigode, com avental laranja. É o jogador.
- **Cena:** restaurante de perfil, com a cozinha atrás da bancada e as mesas encostadas na parede. Os clientes sentam de perfil, um de frente para o outro.
- **Missão:** um balão fixo no topo da tela, sempre visível. Nenhum personagem apresenta as missões.
- **Garçom:** pequeno, de boné verde. Ele só entrega a comida.
- **Informações sobre os clientes:** minimalistas, com um rosto, uma barra fina e um balão com o pedido. Balão dourado significa cliente VIP.
- **Mapa das tabelas:** sempre mostra a cardinalidade (1 ou N) de cada ligação.

As cores da interface já estão em [`src/styles/global.css`](../src/styles/global.css). Os estados dos clientes usam estas:

| Estado    | Cor       |
| --------- | --------- |
| Comendo   | `#8cc4ee` |
| Calmo     | `#8fdc5c` |
| Esperando | `#ffc94d` |
| Irritado  | `#ff4f55` |

## 7. O que ainda falta

- Desenhar os pratos dos outros dias. Hoje só existem os 5 do Dia 1.
  - **Dia 2:** Frango grelhado, Filé ao molho, Camarão ao alho e Salada da casa.
  - **Dia 3:** Omelete de ervas, Frango com legumes, Linguiça acebolada e Purê da casa.
  - **Dia 4:** Salmão ao limão, Risoto de açafrão, Filé trufado, Pato com laranja, Lagosta grelhada, Batata rústica e Aspargos na brasa.
- Desenhar os ingredientes que não aparecem no Dia 1: Filé mignon, Cogumelo, Manjericão, Pimenta-do-reino, Linguiça, Peixe branco, Ovo caipira, Cenoura, Salsinha, Cebolinha, Orégano, Salmão, Lagosta, Pato, Aspargo, Laranja, Limão-siciliano, Trufa negra e Alecrim.
- Decidir como mostrar mais de 4 mesas. A cena comporta 4, mas o banco do Dia 2 tem 12, o do Dia 3 tem 5 e o do Dia 4 tem 6.
- Escolher como mostrar várias tabelas na parte de baixo da tela.
- Criar a cena de verdade (`KitchenScene`) e ligá-la à tela de jogo. Hoje só a demonstração usa a arte.
- Refazer a tela de jogo com o balão da missão no topo e o editor embaixo, como em [`main-screen.png`](concept-art/game-screen/main-screen.png).

## 8. Se algo der errado

| Problema                                 | Causa mais comum                                                                   |
| ---------------------------------------- | ---------------------------------------------------------------------------------- |
| Quadrado verde ou preto no lugar da arte | O nome da folha está errado ou o arquivo não está em `public/assets`               |
| O desenho aparece cortado                | O tamanho do quadro no `sprites.json` não bate com a imagem                        |
| Tudo borrado                             | Falta `pixelArt: true`, ou o CSS da página está esticando o jogo                   |
| O chef aparece na frente da bancada      | Falta o `setDepth` com os valores de `DEPTH`                                       |
| A imagem nova não aparece                | O navegador guardou a antiga: recarregue com `Ctrl+Shift+R`                        |
| Erro 404 depois de publicar              | O site está em uma subpasta. Os caminhos começam em `/assets`, na raiz do endereço |
