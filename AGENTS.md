# AGENTS.md

## Testes de rotas

Toda rota precisa de um teste E2E que acessa o servidor e o banco de dados de
verdade, sem mocks.

- Os testes ficam em `tests/`, espelhando o caminho da rota. Exemplo:
  `/api/v1/status` é testada em `tests/api/v1/status.test.ts`.
- O `tests/global-setup.ts` faz o build, sobe o servidor de produção e fornece
  `baseUrl` e `databaseUrl` via `inject`.
- Suba o banco antes de rodar `npm test`:
  `docker compose --env-file .env.development up -d --wait`

## Fluxo de trabalho (GitHub Flow)

Siga o GitHub Flow.

- Sempre parta da `main` atualizada: `git checkout main && git pull`, e só
  então crie a branch da mudança.
- Faça as alterações na branch, abra um PR para a `main` e faça o merge por ele.
- Depois do merge, apague a branch local e a remota:
  `git branch -d <branch>` e `git push origin --delete <branch>`.
