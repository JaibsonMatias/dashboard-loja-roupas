# Webhooks de deploy e rollback

Os workflows usam `PRODUCTION_DEPLOY_HOOK_URL` para iniciar um deploy e `PRODUCTION_ROLLBACK_HOOK_URL` para solicitar rollback. Ambos são secrets do ambiente protegido `production`; nunca os coloque no código, no README ou em logs.

## Render

No serviço do Render, abra **Settings > Deploy Hook**, escolha a branch `main` e copie a URL uma única vez para o secret `PRODUCTION_DEPLOY_HOOK_URL`. O Deploy Hook dispara deploy, mas não faz rollback. Para `PRODUCTION_ROLLBACK_HOOK_URL`, use um endpoint privado (wrapper/API) que autentique na API do Render e restaure o último deploy saudável. Teste a idempotência do wrapper antes de habilitar o rollback automático.

## Railway

O deploy pode ser iniciado pelo mecanismo de deploy escolhido no projeto Railway. O rollback normalmente é feito selecionando um deployment anterior bem-sucedido na interface de Deployments. Não configure `PRODUCTION_ROLLBACK_HOOK_URL` apontando para uma URL arbitrária: só use um wrapper/API autenticado que execute exatamente essa restauração e valide o serviço/projeto alvo.

## Vercel

Crie um Deploy Hook para a branch `main`, por exemplo com `vercel deploy-hooks create <nome> --git-branch main`, e salve a URL no secret `PRODUCTION_DEPLOY_HOOK_URL`. Rollback é uma operação separada, executada por `vercel rollback <deployment-id-or-url>` com token e projeto autorizados. Portanto, `PRODUCTION_ROLLBACK_HOOK_URL` deve apontar para um wrapper seguro que receba a solicitação do workflow, valide o ambiente e execute o rollback; o Deploy Hook da Vercel não é rollback.

## Smoke test e segurança

Configure `PRODUCTION_URL` como variável não secreta com a URL HTTPS pública da aplicação. O workflow só tenta rollback depois de um deploy realmente iniciado e de um smoke test malsucedido. Não configure hooks reais enquanto o provedor, projeto e URL pública não estiverem definidos.

## Sentry no dashboard

Para ativar erros e tracing, configure `NEXT_PUBLIC_SENTRY_DSN` e, opcionalmente, `NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE`. Para upload de source maps no build, configure `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` e `SENTRY_PROJECT` como secrets/variables do ambiente de produção. O código desativa o SDK quando o DSN está vazio e não envia PII por padrão.
