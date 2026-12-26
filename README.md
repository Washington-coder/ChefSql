# Chef SQL

Jogo de navegador para aprender e praticar SQL. Você é o chefe de cozinha de um restaurante e resolve as missões de cada dia de trabalho escrevendo comandos SQL reais, do quiosque de rua ao restaurante sofisticado.

O jogo roda inteiro no navegador, sem backend: o SQL é executado pelo SQLite compilado para WebAssembly (`sql.js`).

> Os quatro dias podem ser jogados do início ao fim, com missões, dicas, paciência dos clientes, pontuação e progresso salvo no navegador. O andamento está em [TASKS.md](TASKS.md).

## Os quatro dias

| Dia | Cenário         | O que se pratica                       |
| --- | --------------- | -------------------------------------- |
| 1   | Quiosque de rua | `SELECT`, `WHERE`, `LIMIT`, `ORDER BY` |
| 2   | Horário de pico | `COUNT`, `SUM`, `GROUP BY`             |
| 3   | Fornecedor      | `INSERT`, `UPDATE`, `DELETE`           |
| 4   | Banquete        | `INNER JOIN`                           |

## Como se joga

1. O balão no topo conta o que está acontecendo e o que a consulta precisa trazer.
2. Escreva o SQL no editor e aperte **Executar** (ou `Ctrl+Enter`). As abas ao lado mostram as tabelas e o mapa das ligações entre elas.
3. Acertou: o garçom leva a comida e a mesa dá uma nota de 0 a 5. Errou: o jogo explica o motivo, e você tenta de novo.
4. Quem espera demais fica irritado e tira pontos do dia. O tempo para com a pausa, entre as missões e quando a janela perde o foco.
5. Terminar um dia libera o próximo. No **Sandbox** não há relógio nem missões.

Os tempos e os pontos ficam em [`src/game/config.ts`](src/game/config.ts).

## Como rodar

É preciso ter o [Node.js](https://nodejs.org) instalado (o projeto é desenvolvido com a versão 24).

```bash
npm install
npm run dev
```

Depois, abra http://localhost:5173.

## Comandos

```bash
npm install            # instala dependências
npm run dev            # servidor de desenvolvimento do Vite com HMR — http://localhost:5173
npm run build          # type-check (tsc --noEmit) + build de produção do Vite em dist/
npm run preview        # serve o build de produção localmente
npm run typecheck      # verifica tipos sem gerar artefatos (tsc --noEmit)
npm run lint           # ESLint
npm run lint:fix       # corrige lint automaticamente
npm run format         # formata tudo com Prettier
npm run format:check   # verifica formatação (Prettier)
npm test               # roda a suíte de testes (vitest run) uma única vez
npm run test:watch     # roda os testes em modo watch
npm run test:coverage  # roda os testes com relatório de cobertura
```

No Windows, se todos os testes falharem com `Vitest failed to find the current suite`, o terminal está em `c:\` com letra minúscula. Entre de novo na pasta usando `C:\` e rode outra vez.

## Testar a arte do jogo

Com `npm run dev` ligado, abra http://localhost:5173/art-demo.html. A página mostra a cena de cada dia, a reação a cada comando, todos os pratos, ingredientes e ícones e as artes conceituais. Ela só existe em desenvolvimento e não entra em `npm run build`.

Para trocar ou criar uma arte, siga o [guia da arte](docs/art-guide.md) ou use a skill `/add-art` no Claude Code.

## Tecnologias

TypeScript, React, Vite, Zustand, sql.js, Phaser 4, Vitest e React Testing Library.

## Documentação

- [specifications.md](specifications.md): regras do jogo, tabelas, missões e telas.
- [AGENTS.md](AGENTS.md): estrutura do código, convenções e critérios de pronto.
- [TASKS.md](TASKS.md): o que está feito e o que falta.
- [docs/art-guide.md](docs/art-guide.md): desenhos, cenários e animações, e como mudá-los.
