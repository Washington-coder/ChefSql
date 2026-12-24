---
name: add-art
description: Incorpora arte nova ou alterada ao Chef SQL (sprites, folhas de sprites, animações, cenários, ícones, pratos, ingredientes, personagens, efeitos de movimento e artes conceituais) e deixa tudo testável em http://localhost:5173/art-demo.html. Use quando o usuário entregar uma imagem ou pasta de imagens, pedir para adicionar, trocar ou corrigir um sprite, cenário ou animação, ou quiser ver uma arte na página de demonstração. Não use para ligar a arte às telas do jogo.
argument-hint: '[imagem ou pasta] [o que ela é]'
---

# Incorporar arte ao Chef SQL

Pedido: $ARGUMENTS

Leva uma arte do arquivo recebido até a página de demonstração, registrada, validada e documentada. O `docs/art-guide.md` tem os nomes, tamanhos e regras visuais que já existem: leia antes de começar.

## Limite

A arte termina na demonstração. **Não altere `src/screens`, `src/components`, `src/App.tsx` nem crie ou mude cenas do jogo**, a menos que o usuário peça a integração com todas as letras. Os arquivos que esta skill costuma mexer são:

- `public/assets/sprites` e `public/assets/scenes`
- `docs/concept-art` e `docs/art-guide.md`
- `src/demo`
- `src/game/scene/sceneLayout.ts`, só quando a demonstração precisa de uma posição nova

## 1. Descubra o que chegou

Abra cada imagem com a ferramenta Read e confira tamanho e transparência com `file imagem.png` (Git Bash): `RGBA` ou `colormap` pode ter transparência, `RGB` não tem.

| Tipo                              | Destino                                                      | Precisa registrar?       |
| --------------------------------- | ------------------------------------------------------------ | ------------------------ |
| Folha de sprites, ícones, objetos | `public/assets/sprites/<folha>.png`                          | Sim, no `sprites.json`   |
| Cenário de um dia                 | `public/assets/scenes/day-N-background.png` e `-counter.png` | Não                      |
| Arte conceitual, estudo de tela   | `docs/concept-art/`                                          | Não                      |
| Efeito de movimento (sem imagem)  | código em `src/demo/artDemo.ts`                              | Um botão na demonstração |

Só pergunte ao usuário o que a imagem e o pedido não respondem, como a ordem de quadros ambígua ou se a arte substitui outra. Nome, velocidade e repetição têm padrão: escolha e conte no final.

## 2. Prepare a imagem

A arte precisa chegar assim ao projeto:

- **PNG com fundo transparente.** Cenários de fundo são a exceção.
- **Tamanho original de pixel art**, sem ampliação. Se cada pixel do desenho ocupa 4×4 na imagem, reduza 4 vezes, sem suavizar.
- **Quadros iguais, lado a lado**, sem espaço entre eles. Personagens usam 64×64, com os pés 2 pixels acima da borda de baixo. Os outros tamanhos estão no guia.
- **Cenários em 480×162**, com fundo e bancada em arquivos separados.
- **Sem texto desenhado**: textos do jogo são HTML.

Se faltar algo, ajuste uma cópia com um script temporário **fora do repositório** e guarde só o PNG final no projeto. O projeto não tem biblioteca de imagens: peça autorização antes de instalar qualquer uma. Quando o ajuste exigir redesenhar (JPG borrado, fundo misturado ao desenho), explique o problema e peça outro arquivo em vez de entregar uma arte ruim.

Antes de substituir um arquivo que já existe, compare os dois e confirme que é essa a troca pedida. Uma folha trocada precisa manter os nomes que já são usados.

## 3. Registre no `sprites.json`

A chave é o nome do arquivo sem `.png`, em inglês e com hífens. Conte os quadros a partir do zero, da esquerda para a direita e de cima para baixo.

```json
"waiter": {
  "file": "waiter.png",
  "frameWidth": 64,
  "frameHeight": 64,
  "animations": {
    "idle": { "start": 0, "end": 3, "frameRate": 4, "repeat": -1 },
    "deliver": { "start": 6, "end": 9, "frameRate": 8, "repeat": 0 }
  }
}
```

- `animations` é para o que se move; `frames` é para desenhos parados (`"frames": { "tomato": 0 }`). Uma folha pode ter os dois.
- `repeat: -1` repete sempre (parado, andando, esperando). `repeat: 0` toca uma vez (ações e reações).
- Velocidades de partida: 4 para respiração, 8 para andar e agir, 10 para comemorar.

## 4. Valide os arquivos

```bash
npx vitest run src/game/scene src/demo
```

O `artFiles.test.ts` acusa arquivo ausente ou sem registro, falta de transparência, quadro que não divide a imagem, animação fora da folha e cenário no tamanho errado. Corrija a arte ou o registro, nunca o teste.

## 5. Deixe testável na demonstração

Com `npm run dev` ligado:

- **Folha de sprites:** já aparece em `http://localhost:5173/art-demo.html#<folha>`, sem código. Recarregue a página.
- **Cenário:** aparece no botão do dia, em "Cenário".
- **Arte conceitual:** aparece sozinha em "Artes conceituais".
- **Efeito de movimento ou arte que depende do conjunto** (posição, ordem de desenho, vários personagens): acrescente à cena em `src/demo/artDemo.ts`, com um botão que dispara o efeito. Use as posições de `sceneLayout.ts`. O projeto usa Phaser 4: confira a API dessa versão.

Se houver navegador disponível na sessão, abra a página e olhe o resultado. Se não, diga que falta a conferência visual e entregue o link.

## 6. Documente e entregue

1. Atualize o `docs/art-guide.md`: a tabela de folhas e, se a arte supriu uma falta, a seção "O que ainda falta".
2. Marque no `TASKS.md` só o que ficou inteiro. Arte na demonstração não conclui tarefa de animação do jogo.
3. Rode as cinco validações descritas em `.claude/CLAUDE.md`.
4. Entregue um resumo com o que entrou, os nomes para usar no código (`folha/animação`), as escolhas que você fez, o link direto da demonstração e o que o usuário deve conferir.
5. **Espere a confirmação do usuário antes do commit e do push.**
