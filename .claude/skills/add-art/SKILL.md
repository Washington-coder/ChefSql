---
name: add-art
description: Incorpora arte nova ou alterada ao Chef SQL (pratos, ingredientes, ícones, personagens, cenários, animações e artes conceituais) e deixa tudo testável em http://localhost:5173/art-demo.html. Use quando o usuário entregar uma imagem de referência, pedir para adicionar, trocar ou corrigir um desenho, cenário ou animação, ou quiser ver uma arte na página de demonstração. Não use para mudar telas ou regras do jogo.
argument-hint: '[imagem de referência, se houver] [o que ela é]'
---

# Incorporar arte ao Chef SQL

Pedido: $ARGUMENTS

Os desenhos são grades de letras em `src/game/art`, não imagens. O `docs/art-guide.md` explica o formato, os arquivos e as decisões visuais: leia antes de começar.

## Limite

**Não altere `src/screens`, `src/components` nem `src/App.tsx`**, a menos que o usuário peça. A página de demonstração usa a mesma cena do jogo: mudar um desenho, cenário ou animação que já existe muda o jogo também. Avise isso na entrega.

## 1. Descubra o que é

| Tipo                     | Destino                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| Prato                    | `src/game/art/dishes.ts` e o nome do banco em `src/game/scene/dishSprites.ts`      |
| Ingrediente              | `src/game/art/foods.ts` e o nome do banco em `src/game/scene/ingredientSprites.ts` |
| Ícone                    | `src/game/art/icons.ts`                                                            |
| Personagem               | peças em `src/game/art/characters.ts`, montagem em `src/game/scene/drawPeople.ts`  |
| Cenário                  | `src/game/scene/drawBackdrops.ts`, com as cores de `DAY_PALETTES`                  |
| Animação                 | `src/game/scene/chefActions.ts`, `stockActions.ts` ou `dishDelivery.ts`            |
| Arte conceitual (imagem) | `docs/concept-art/`, sem registrar em lugar nenhum                                 |

Uma imagem recebida é referência: abra com a ferramenta Read e **redesenhe** no formato do projeto. Só pergunte o que a imagem e o pedido não respondem, como se a arte substitui outra. O resto tem padrão: escolha e conte no final.

## 2. Desenhe

- Sem contorno, dois tons por peça, silhueta reconhecível no tamanho real. Compare com os vizinhos do mesmo arquivo.
- Pratos: cerca de 14×10. Ingredientes: 10×9. Ícones: 10×10.
- Todas as linhas com o mesmo número de letras; `.` é transparente.
- Use as cores de `PIXEL_COLORS`. Crie uma letra nova só se nenhuma servir.
- Nome em inglês, com hífens.

Em animações, só use `await` em um movimento que nada mais interrompe: um movimento novo na mesma propriedade cancela o antigo, e quem esperava por ele para ali. Termine devolvendo mãos, itens e objetos ao lugar.

## 3. Valide

```bash
npx vitest run src/game/art src/game/scene
```

Os testes acusam linha de tamanho diferente, letra sem cor, prato ou ingrediente de algum dia sem desenho e animação que não devolve a cozinha ao normal. Corrija a arte, nunca o teste. Uma animação nova entra na lista do `KitchenDirector.test.ts`.

## 4. Deixe testável na demonstração

Com `npm run dev` ligado:

- **Prato, ingrediente e ícone:** aparecem sozinhos em `http://localhost:5173/art-demo.html`, em `#dishes`, `#foods` e `#icons`.
- **Cenário e personagem:** aparecem no botão do dia.
- **Arte conceitual:** aparece sozinha no fim da página.
- **Animação nova:** acrescente um botão em `src/demo/demoActions.ts`.

Se houver navegador disponível na sessão, abra a página e olhe o resultado. Se não, diga que falta a conferência visual e entregue o link.

## 5. Documente e entregue

1. Atualize o `docs/art-guide.md` se mudou uma contagem, um arquivo ou uma decisão visual.
2. Marque no `TASKS.md` só o que ficou inteiro.
3. Rode as cinco validações descritas em `.claude/CLAUDE.md`.
4. Entregue um resumo com o que entrou, as escolhas que você fez, o link da demonstração e o que o usuário deve conferir.
5. **Espere a confirmação do usuário antes do commit e do push.**
