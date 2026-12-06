<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Orientações do projeto

- Preserve este bloco de orientações gerado pelo Next.js; consulte a documentação local da versão instalada antes de alterar APIs do framework.
- Use TypeScript e mantenha compatibilidade com as versões de Next.js e React declaradas em `package.json`.
- Execute `npm test`, `npm run lint`, `npm run build` e os testes Playwright aplicáveis.
- Para testes E2E, mantenha seletores acessíveis e evite dependência de dados reais ou serviços externos instáveis.
- Não altere diretamente `main`; use branch e Pull Request.
- Não exponha tokens, secrets ou dados de clientes.
- Consulte `AI_AGENTS.md` e os perfis em `.github/agents/` para divisão de responsabilidades.
