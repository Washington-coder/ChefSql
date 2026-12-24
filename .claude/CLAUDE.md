@../AGENTS.md

# Claude Code no Chef SQL

O `AGENTS.md` importado acima traz as regras do projeto e continua sendo o lugar de editá-las. Este arquivo só acrescenta o que é específico do dia a dia com o Claude Code. Não remova o import: com um `CLAUDE.md` presente, o Claude Code não carrega o `AGENTS.md` sozinho.

## Antes de implementar

- Localize a tarefa em `TASKS.md` e leia a seção de `specifications.md` indicada entre parênteses.
- Se a tarefa mexe em interface, siga o padrão visual consolidado, descrito em `.claude/rules/ui.md`. Tela nova deve parecer parte do mesmo jogo.
- Para incorporar ou trocar arte (sprite, animação, cenário, ícone, arte conceitual), use a skill `add-art`. A arte nova aparece primeiro em `http://localhost:5173/art-demo.html` e só entra nas telas do jogo quando isso for pedido.

## Quando uma tarefa está pronta (Done)

Uma tarefa só é Done depois que as validações **rodaram nesta sessão, após a última alteração**, e todas passaram:

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

- Elas não dependem umas das outras: rode em paralelo.
- O comportamento novo precisa ter teste, e bug corrigido precisa de teste de regressão.
- Se algo falhar, corrija a causa. Nunca pule, apague ou afrouxe um teste para passar.
- Se não foi possível rodar alguma validação, diga isso e deixe a tarefa como pendente.

Só então atualize o `TASKS.md`:

- Use `[x]` apenas quando **tudo** o que a linha descreve existe no código.
- Tarefa parcial continua `[ ]`, com uma nota curta no fim: `(X feito; falta Y)`.

## Commit e push

- **Peça confirmação antes de cada commit e push.** Termine e valide o trabalho, mostre o que mudou e como conferir, e espere o dono do projeto dizer que está tudo ok. A confirmação vale só para aquela entrega, não para as próximas.
- Depois da confirmação, o commit e o push vão direto na `main`, sem criar branch nem pull request.
- Se uma branch chegar a existir, apague-a logo depois do merge, no computador (`git branch -d`) e no GitHub (`git push origin --delete`). Confira antes se ela está inteira na `main`; se o `-d` recusar, não force com `-D`.
- Só envie trabalho que esteja Done, conforme a seção acima.
- Um assunto por commit, no formato descrito no `AGENTS.md`.
- Arquivo que você não criou e que não faz parte da tarefa fica fora do commit. Avise que ele existe.
- A confirmação de um commit não inclui reescrever o histórico: `push --force` e semelhantes exigem um pedido à parte.

## Particularidades do ambiente

- **Testes no Windows**: se todos os arquivos falharem com `Vitest failed to find the current suite`, o problema é o diretório atual com a letra do drive minúscula (`c:\`), não o código. Rode pelo PowerShell ou, no Git Bash, execute `cd "$(pwd)"` antes.
- **Phaser**: o projeto usa a versão 4. Muitos exemplos na internet são da 3, então confira a API da versão 4 antes de escrever a cena.
