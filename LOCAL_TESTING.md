# Testes locais — frontend

Este guia define a validação local antes de abrir ou atualizar uma Pull Request. Execute em ambiente de desenvolvimento, nunca contra produção.

## Pré-requisitos
- Node.js 20.9+ e npm 10+.
- Dependências instaladas com `npm ci`.
- `.env.local` configurado com a URL da API de desenvolvimento; não versione segredos.

## Rotina obrigatória
Na raiz do frontend, execute:

```powershell
npm ci
npm test
npm run test:coverage
npm run lint
npm run build
npm run e2e
```

Atalho sequencial:

```powershell
npm run verify:local
```

O Playwright inicia o frontend de produção local em `127.0.0.1:3000`. Os testes E2E atuais interceptam chamadas da API em cenários simulados; portanto, aprovação E2E não substitui teste integrado com o backend real.

## Smoke test integrado com backend
1. Inicie primeiro o backend local e confirme que está acessível em `http://localhost:8080`.
2. Confirme que `.env.local` aponta para essa API e reinicie o frontend se alterar a variável.
3. Inicie o frontend com `npm run dev`.
4. Valide login, dashboard, produtos, fornecedores, criação de venda, histórico e alertas usando somente dados de teste.
5. Confira no navegador e nos logs do backend se as operações foram concluídas corretamente. Não use contas ou dados de produção.

## Evidência obrigatória na PR
Registre commit SHA, comandos executados, resultado (passou/falhou/não executado), quantidade de testes quando disponível e dependências ausentes. Diferencie testes unitários, E2E com mocks e smoke test integrado real. Nunca declare teste local executado sem ter executado e observado o resultado.
