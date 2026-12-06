# Dashboard da Loja de Roupas

Dashboard web para acompanhamento de vendas, produtos, estoque e movimentações de uma loja de roupas. A interface consome a API do projeto [Projeto Loja de Roupas Backend](https://github.com/JaibsonMatias/Projeto_Loja_De_Roupas_backend).

> Projeto em evolução. Testes automatizados, lint e build de produção são validados pelo GitHub Actions.

[![Qualidade](https://github.com/JaibsonMatias/dashboard-loja-roupas/actions/workflows/quality.yml/badge.svg)](https://github.com/JaibsonMatias/dashboard-loja-roupas/actions/workflows/quality.yml)

## Funcionalidades

- Visão gerencial com faturamento, quantidade de vendas e ticket médio;
- gráficos de faturamento diário e produtos/categorias mais vendidos;
- consulta e cadastro de produtos, clientes, fornecedores e vendas;
- alertas de estoque baixo;
- páginas de erro e endereço não encontrado, com opção de recuperação e captura de exceções no Sentry;
- consulta administrativa e paginada do histórico de operações da API;
- acompanhamento de movimentações de estoque;
- páginas de detalhes e histórico de vendas;
- exportações disponibilizadas pela API.

## Tecnologias

- Next.js 16 com App Router;
- React 19 e TypeScript;
- Tailwind CSS 4;
- Recharts;
- ESLint;
- API REST em Java/Spring Boot.

## Pré-requisitos

- Node.js 20 ou superior;
- npm 10 ou superior;
- API do backend disponível localmente ou em uma URL acessível pelo navegador.

## Executando localmente

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra <http://localhost:3000>.

Ao abrir o dashboard, acesse `/login` com o usuário e a senha configurados no backend. O token JWT é mantido somente no armazenamento local do navegador, enviado automaticamente nas chamadas da API e removido ao clicar em **Sair** ou quando expira.

Para validar a versão de produção:

```bash
npm run lint
npm run build
npm run start
```

## Testes automatizados

Os testes de serviços usam o runner nativo do Node.js. Os fluxos de interface são verificados com Playwright em Chromium, incluindo:

- login, proteção de rotas, encerramento de sessão e navegação acessível;
- carregamento dos indicadores do dashboard e atualização dos relatórios ao trocar o período;
- pesquisa, filtros, paginação e atualização manual da listagem de produtos, cadastro com validação de dados e relacionamentos, tratamento de código de barras duplicado, criação de vendas, recuperação de falha no carregamento inicial, validação de estoque, consolidação de quantidades repetidas no carrinho, remoção de itens, preservação do carrinho e nova tentativa após falha da API, histórico e detalhes de vendas;
- consulta, paginação, estado vazio e recuperação de erros na tela de auditoria;
- pesquisa, filtros, cadastro, detalhes, edição, inativação, reativação e recuperação de erros na gestão de fornecedores;
- alertas de estoque baixo, produtos sem estoque, estado vazio e recuperação após falha da API.

Em um checkout limpo, instale a ferramenta e o navegador antes de executar os testes E2E (a versão abaixo é a mesma usada no CI):

```bash
npm install --no-save --package-lock=false @playwright/test@1.56.1
npx playwright install chromium
```

Depois, execute os testes:

```bash
npm test
npm run test:coverage
npx playwright test
```

No pipeline do GitHub Actions, o Playwright e o Chromium são instalados automaticamente antes da execução dos testes E2E.

## Executando com Docker

Com Docker instalado, construa e inicie o dashboard:

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:8080 -t loja-roupas-dashboard .
docker run --rm -p 3000:3000 loja-roupas-dashboard
```

Acesse <http://localhost:3000>. O endereço da API é incorporado durante o build pelo argumento `NEXT_PUBLIC_API_URL`; para outro ambiente, informe a URL pública da API no comando `docker build`. A API e o PostgreSQL são iniciados separadamente pelo Compose do repositório backend.

## Configuração

A variável `NEXT_PUBLIC_API_URL` define a URL base da API. Não coloque tokens ou senhas em variáveis com prefixo `NEXT_PUBLIC_`, pois elas podem ser expostas no navegador.

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

O arquivo `.env.example` contém somente valores de desenvolvimento. Em produção, configure a URL HTTPS da API no provedor de deploy e nunca publique `.env.local`.

## Estrutura principal

```text
app/          páginas e componentes do App Router
services/     cliente tipado para a API REST
public/       arquivos públicos
e2e/          testes de ponta a ponta com Playwright
```

## Backend relacionado

- Repositório: [Projeto_Loja_De_Roupas_Backend](https://github.com/JaibsonMatias/Projeto_Loja_De_Roupas_backend)

## Roadmap

- ampliar a cobertura automatizada de componentes e fluxos críticos, incluindo testes de componentes isolados;
- documentar screenshots e ambiente de demonstração;
- melhorar estados de carregamento e mensagens de erro;
- adicionar perfis de acesso além do administrador.

## Segurança e dependências

As dependências são verificadas pelo GitHub Actions e pelo Dependabot. A auditoria atual do npm foi corrigida sem vulnerabilidades conhecidas. Dados sensíveis não devem ser armazenados no navegador nem em variáveis públicas.

## Deploy e monitoramento

O workflow `Deploy production` valida lint e build quando executado manualmente ou quando uma tag `vX.Y.Z` é criada. Depois da validação, ele chama o secret `PRODUCTION_DEPLOY_HOOK_URL` configurado no ambiente protegido `production`. O hook pode ser fornecido por Vercel, Render, Railway ou outro provedor compatível.

Configure também a variável `NEXT_PUBLIC_API_URL` no ambiente `production` do GitHub. O workflow `Production monitoring` verifica periodicamente a variável `PRODUCTION_URL`; em caso de indisponibilidade, abre uma issue de alerta sem repetir uma issue já aberta.

Consulte [OBSERVABILITY.md](OBSERVABILITY.md) para métricas, limiares e alertas recomendados.

Se o smoke test pós-deploy falhar, o workflow chama `PRODUCTION_ROLLBACK_HOOK_URL` para restaurar a última versão saudável no provedor. O workflow `Rollback production` também permite solicitar um rollback manual informando o motivo. O hook precisa ser configurado no ambiente `production` e deve representar uma operação idempotente de rollback do provedor.

Para configurar Render, Railway ou Vercel sem publicar credenciais, consulte [WEBHOOKS.md](WEBHOOKS.md). A captura opcional de erros e tracing usa Sentry quando `NEXT_PUBLIC_SENTRY_DSN` estiver configurado; consulte [OBSERVABILITY.md](OBSERVABILITY.md).

## Contribuição

Consulte [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir uma issue ou pull request.

Para reportar uma vulnerabilidade, consulte [SECURITY.md](SECURITY.md) e utilize o canal privado de Security Advisories do GitHub.

## Licença

Distribuído sob a licença [MIT](LICENSE).
