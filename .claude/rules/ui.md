---
paths:
  - 'src/App.tsx'
  - 'src/components/**/*.{tsx,css}'
  - 'src/screens/**/*.{tsx,css}'
  - 'src/styles/**/*.css'
---

# Padrão visual consolidado

A interface é minimalista: painéis chapados, sem bordas, sombras nem degradês, para a cena em pixel art ser o destaque. Reaproveite o que existe antes de criar estilo novo. As referências são `GameScreen` (tela com cabeçalho e painéis), `LevelSelectScreen` (cartões clicáveis) e `TitleScreen` (menu e diálogo).

## Cores e fontes

- Use as variáveis de `src/styles/global.css`. Se faltar uma cor, crie a variável lá em vez de escrever o hexadecimal no componente.
- Cada cor tem um significado:

| Variável                            | Uso                                                      |
| ----------------------------------- | -------------------------------------------------------- |
| `--color-bg` / `--color-panel`      | fundo da tela / painel                                   |
| `--color-line`                      | linhas finas e botão comum sobre um painel               |
| `--color-accent`                    | ação principal, foco, pontos e palavras-chave do SQL     |
| `--color-success` / `--color-error` | sucesso / erro e cliente irritado, sempre em texto       |
| `--color-text` / `--color-text-dim` | texto principal / texto de apoio                         |
| `--color-paper` / `--color-ink`     | painel claro da missão e botão ligado / texto sobre eles |

- As três primeiras mudam com o dia. Coloque `data-day={dayId}` no elemento da tela ou do cartão, e tudo dentro dele acompanha.
- `--font-title` (Jersey 10) é para títulos, rótulos e botões, a partir de 1.2rem: abaixo disso ela fica difícil de ler. `--font-code` é para SQL e dados. O resto usa `--font-body`.

## Peças da interface

- **Botão**: classe global `pixel-button`, com `pixel-button--primary` na ação principal (no máximo uma por grupo). Em botões lado a lado, a principal vem por último: "Limpar", depois "Executar". `aria-pressed` já tem estilo.
- **Painel**: classe global `pixel-panel`, que traz só o fundo. O componente define tamanho e espaçamento.
- **Tela**: `<main>` com `min-height: 100dvh`, fundo `--color-bg` e conteúdo centralizado com largura máxima.
- **Cabeçalho**: grade `1fr auto 1fr`, com botão de voltar à esquerda, `<h1>` no centro e selo de status ou espaçador à direita.
- **Desenho em pixels**: `PixelIcon` para ícones, pratos e ingredientes; `ChefPortrait` para o chef; `ScenePreview` para o cenário de um dia. A escala é sempre um número inteiro.
- **Tabela de dados**: sempre o componente `DataTable`.
- **Editor de SQL**: sempre o componente `SqlEditor`.
- **Dados do banco**: componente `DataTabs`, com o mapa das tabelas como aba padrão e até duas tabelas lado a lado.
- **Resposta de uma consulta**: componente `QueryResult`, que já trata erro, resposta errada e resultado vazio.
- **Faixa da missão**: `MissionPanel`, o único painel claro.
- **Estrelas**: componente `StarRating`, para a fase (3) e para a nota dos clientes (5).
- Cantos retos, sem sombra. Separe com espaço antes de usar uma linha. Não use bibliotecas de UI, Tailwind nem CSS Modules.

## Estados

- **Carregando e vazio**: frase curta no tom da cozinha ("Preparando o banco da cozinha...").
- **Erro**: bloco em `--color-bg` com título em `--color-error`, mensagem amigável e detalhe técnico, com `role="alert"` e o tremor `error-shake`.

## Movimento

- Interação: 350ms com `--ease-spring`; ao passar o mouse, o elemento sobe 3px. Entrada de elementos: 400–800ms com `--ease-enter`, em sequência quando são vários.
- `global.css` já reduz as animações CSS com `prefers-reduced-motion`. A cena também respeita, com `isStill`. Animações novas em JavaScript precisam checar essa preferência por conta própria.

## Código

- Um arquivo CSS por componente, na mesma pasta, com classes no formato `bloco__elemento--modificador` em inglês.
- Componente como função com `export default`, props em `interface NomeProps`, sem regra de jogo dentro.
- Textos para o jogador em português. Botão só com ícone leva `aria-label`.
- Nos testes, busque por papel ou texto (`getByRole`), não por classe.
- Confira o layout em desktop e em largura de tablet. O cabeçalho se reorganiza em 540px.
