# Chef SQL

Jogo de navegador para aprender e praticar SQL. Você é o chefe de cozinha de um restaurante e resolve as missões de cada dia de trabalho escrevendo comandos SQL reais, do quiosque de rua ao restaurante sofisticado.

O jogo roda inteiro no navegador, sem backend: o SQL é executado pelo SQLite compilado para WebAssembly (`sql.js`).

> **Em desenvolvimento.** Hoje já dá para abrir os quatro dias, explorar as tabelas e executar consultas. Missões, pontuação, paciência dos clientes, sandbox e a cena animada ainda não foram feitos. O andamento está em [TASKS.md](TASKS.md).

## Os quatro dias

| Dia | Cenário         | O que se pratica                       |
| --- | --------------- | -------------------------------------- |
| 1   | Quiosque de rua | `SELECT`, `WHERE`, `LIMIT`, `ORDER BY` |
| 2   | Horário de pico | `COUNT`, `SUM`, `GROUP BY`             |
| 3   | Fornecedor      | `INSERT`, `UPDATE`, `DELETE`           |
| 4   | Banquete        | `INNER JOIN`                           |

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

Com `npm run dev` ligado, abra http://localhost:5173/art-demo.html. A página mostra a cena montada, todos os sprites e animações e as artes conceituais. Ela só existe em desenvolvimento e não entra em `npm run build`.

Para trocar ou criar uma arte, siga o [guia da arte](docs/art-guide.md) ou use a skill `/add-art` no Claude Code.

## Tecnologias

TypeScript, React, Vite, Zustand, sql.js, Phaser 4, Vitest e React Testing Library.

## Documentação

- [specifications.md](specifications.md): regras do jogo, tabelas, missões e telas.
- [AGENTS.md](AGENTS.md): estrutura do código, convenções e critérios de pronto.
- [TASKS.md](TASKS.md): o que está feito e o que falta.
- [docs/art-guide.md](docs/art-guide.md): sprites, animações e cenários, e como usá-los.
