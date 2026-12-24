---
paths:
  - 'src/App.tsx'
  - 'src/components/**/*.{tsx,css}'
  - 'src/screens/**/*.{tsx,css}'
  - 'src/styles/**/*.css'
---

# Padrão visual consolidado

A interface já tem uma identidade: cozinha escura, pixel art, bordas grossas e sombras duras. Reaproveite o que existe antes de criar estilo novo. As referências são `GameScreen` (tela com cabeçalho e painéis), `LevelSelectScreen` (cartões clicáveis) e `TitleScreen` (menu e diálogo).

## Cores e fontes

- Use as variáveis de `src/styles/global.css`. Se faltar uma cor, crie a variável lá em vez de escrever o hexadecimal no componente.
- Cada cor tem um significado:

| Variável                                 | Uso                                              |
| ---------------------------------------- | ------------------------------------------------ |
| `--color-gold`                           | títulos de painel, rótulos, foco                 |
| `--color-fire`                           | ação principal e destaque ao passar o mouse      |
| `--color-green`                          | sucesso                                          |
| `--color-red`                            | erro e cliente irritado                          |
| `--color-text` / `--color-text-dim`      | texto principal / texto de apoio                 |
| `--color-border-dark` / `--color-border` | borda externa e sombra / borda interna do painel |

- `--font-pixel` é para títulos, rótulos e botões, sempre em tamanho pequeno. Texto de leitura, dados e SQL usam `--font-body`.

## Peças da interface

- **Botão**: classe global `pixel-button`, com `pixel-button--primary` na ação principal (no máximo uma por grupo). Em botões lado a lado, a principal vem por último: "Limpar", depois "Executar".
- **Painel**: classe global `pixel-panel`, que já traz borda, fundo e sombra dura. O componente só define tamanho e espaçamento. Para outra distância de sombra, defina `--panel-shadow` nele.
- **Tela**: `<main>` com `min-height: 100dvh`, fundo `--color-bg-deep` com brilho radial no topo e conteúdo centralizado com largura máxima.
- **Cabeçalho**: grade `1fr auto 1fr`, com botão de voltar compacto à esquerda, `<h1>` no centro e selo de status ou espaçador à direita.
- **Tabela de dados**: sempre o componente `DataTable`.
- **Editor de SQL**: sempre o componente `SqlEditor`.
- **Dados do banco**: componente `DataTabs`, com o mapa das tabelas como aba padrão e até duas tabelas lado a lado.
- **Resposta de uma consulta**: componente `QueryResult`, que já trata erro, resposta errada e resultado vazio.
- **Balão da missão**: `MissionPanel`, o único painel claro (`--color-paper` e `--color-ink`).
- **Estrelas**: componente `StarRating`, para a fase (3) e para a nota dos clientes (5).
- Cantos retos e sombras sem desfoque. Não use bibliotecas de UI, Tailwind nem CSS Modules.

## Estados

- **Carregando e vazio**: frase curta no tom da cozinha ("Preparando o banco da cozinha...").
- **Erro**: bloco vermelho com título, mensagem amigável e detalhe técnico, com `role="alert"` e o tremor `error-shake`.

## Movimento

- Interação: 100–120ms com `ease`. Entrada de elementos: 250–750ms com `cubic-bezier(0.34, 1.4, 0.64, 1)`.
- `global.css` já reduz as animações CSS com `prefers-reduced-motion`. Animações feitas em JavaScript ou no Phaser precisam checar essa preferência por conta própria.

## Código

- Um arquivo CSS por componente, na mesma pasta, com classes no formato `bloco__elemento--modificador` em inglês.
- Componente como função com `export default`, props em `interface NomeProps`, sem regra de jogo dentro.
- Textos para o jogador em português. Botão só com ícone leva `aria-label`.
- Nos testes, busque por papel ou texto (`getByRole`), não por classe.
- Confira o layout em desktop e em largura de tablet. O cabeçalho se reorganiza em 540px.
