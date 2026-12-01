# Observabilidade em produção

## Sinal de disponibilidade

O workflow `Production monitoring` verifica `PRODUCTION_URL` a cada 15 minutos. Configure essa variável no repositório com a URL pública do dashboard. Uma resposta fora de `2xx`/`3xx` abre uma issue de incidente, evitando duplicar uma issue já aberta.

## Sentry opcional

O dashboard integra `@sentry/nextjs` para capturar exceções de navegador, servidor, Edge e erros globais de renderização. O SDK fica desativado quando `NEXT_PUBLIC_SENTRY_DSN`/`SENTRY_DSN` está vazio. Em produção, configure `NEXT_PUBLIC_SENTRY_DSN` e, se desejado, `NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE` (comece com `0.1` e ajuste pelo volume). Para source maps, use `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` e `SENTRY_PROJECT` somente como secrets/variables do ambiente de build.

Mantenha `sendDefaultPii: false`. Não envie JWT, senhas, CPF, dados de clientes, payloads completos ou headers de autorização para o Sentry. Revise breadcrumbs e integrações antes de aumentar a coleta.

## Métricas recomendadas

Acompanhe no provedor e no Sentry disponibilidade, tempo de resposta, taxa de respostas `5xx`, erros JavaScript agrupados por release, Web Vitals (LCP, INP e CLS), taxa de `401`/`403`, falhas de chamadas para a API e falhas/tempo de build e deploy.

## Alertas iniciais

Considere alerta quando a disponibilidade ficar abaixo de 99,5% em 30 dias, houver duas verificações consecutivas sem resposta, erro `5xx` superar 2% por 5 minutos, uma regressão de Web Vital ou erro novo aumentar abruptamente, ou um deploy de produção falhar. Deduplicate incidentes e inclua a release e o link do evento Sentry na investigação.

O health check confirma disponibilidade, mas não substitui captura de erros. Rollback automático só ocorre após tentativa real de deploy seguida de falha no smoke test; consulte [WEBHOOKS.md](WEBHOOKS.md) para o contrato do hook.
