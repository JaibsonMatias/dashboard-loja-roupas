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

## Arquitetura

O dashboard é a camada de apresentação: o navegador acessa a aplicação Next.js, que consome a API REST do backend. A persistência e as regras de negócio ficam no serviço Java/Spring Boot e no PostgreSQL.

```mermaid
flowchart LR
    U[ navegador ] --> FE[ Next.js / React ]
    FE -->|HTTPS / REST + JWT| API[ API Spring Boot ]
    API -->|JPA| DB[(PostgreSQL)]
    CI[GitHub Actions / Playwright] -. valida .-> FE
```

## Arquitetura

O dashboard é a camada de apresentação: o navegador acessa a aplicação Next.js, que consome a API REST do backend. A persistência e as regras de negócio ficam no serviço Java/Spring Boot e no PostgreSQL.

```mermaid
flowchart LR
    U[Navegador] --> FE[Next.js / React]
    FE -->|REST + JWT| API[API Spring Boot]
    API -->|JPA| DB[(PostgreSQL)]
    CI[GitHub Actions / Playwright] -. valida .-> FE
```

## Tecnologias

- Next.js 16 com App Router;
- React 19 e TypeScript;
- Tailwind CSS 4;
- Recharts;
- ESLint;
- API REST em Java/Spring Boot.

## Pré-requisitos

- Node.js 20.9.0 ou superior (recomendado: versão LTS suportada);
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

Em um checkout limpo, instale as dependências do projeto e o Chromium do Playwright:

```bash
npm ci
npm run test:e2e:install
```

Depois, execute os testes:

```bash
npm test
npm run test:coverage
npm run e2e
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


## Kubernetes local com k3d

O dashboard e a API podem ser executados no mesmo cluster k3d local, sem serviços cloud pagos. O banco PostgreSQL e a API são instalados primeiro pelo repositório backend; o dashboard utiliza o mesmo cluster e namespace `loja-roupas-local`.

Requisitos: Docker, k3d, kubectl, Node.js/npm e os requisitos descritos no README do backend.

1. No repositório [Projeto_Loja_De_Roupas_backend](https://github.com/JaibsonMatias/Projeto_Loja_De_Roupas_backend), execute `sh scripts/k3d-up.sh`. O script cria/reutiliza o cluster local `loja-roupas-local`, solicita credenciais locais, instala PostgreSQL e API e aguarda os deployments.
2. Opcionalmente, no repositório [DeskFlow](https://github.com/JaibsonMatias/DeskFlow), execute `sh scripts/k3d-up.sh`. Ele reutiliza o mesmo cluster, instala o DeskFlow no namespace separado `deskflow-local` e usa a porta local 3001.
3. Neste repositório, execute `sh scripts/k3d-up.sh`. O script verifica se a API está instalada, constrói a imagem do dashboard com `NEXT_PUBLIC_API_URL=http://localhost:8080`, importa a imagem no mesmo cluster e aplica o overlay k3d.
4. Em terminais separados, encaminhe as portas dos serviços que deseja acessar:

```bash
kubectl port-forward -n loja-roupas-local svc/loja-roupas-api 8080:8080
kubectl port-forward -n loja-roupas-local svc/loja-roupas-dashboard 3000:3000
kubectl port-forward -n deskflow-local svc/deskflow 3001:3000
```

5. Abra <http://localhost:3000> para o dashboard e <http://localhost:3001> para o DeskFlow. Autentique com as credenciais locais configuradas ao iniciar cada aplicação.

O endereço da API é público para o JavaScript do navegador e, por isso, o build local aponta para `localhost:8080`; mantenha o port-forward da API ativo durante o uso. Não coloque segredos em `NEXT_PUBLIC_*`.

### Escalabilidade opcional

O overlay `k8s/overlays/autoscaling` habilita HPA de 2 a 5 réplicas e PodDisruptionBudget, mas exige Metrics Server e capacidade de cluster. Ele não é usado no k3d local, que mantém uma réplica para reduzir consumo. Para o backend, mantenha uma réplica enquanto os uploads dependerem de PVC `ReadWriteOnce`; escalar exige armazenamento compartilhado e revisão de concorrência.

O ambiente local não cria Ingress público, LoadBalancer ou recursos pagos. Antes de qualquer deploy de produção, configure imagem imutável, TLS, domínio, secrets do ambiente, backups, monitoramento e revisão de segurança.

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

O endpoint `GET /api/health` retorna somente o estado básico do dashboard (`status` e `service`), sem expor variáveis de ambiente, versões, credenciais ou dados de usuários. Os probes de liveness e readiness do Kubernetes utilizam esse endpoint independente da tela de login.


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
