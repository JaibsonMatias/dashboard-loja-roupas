# Observabilidade em produção

## Sinal de disponibilidade

O workflow `Production monitoring` verifica `PRODUCTION_URL` a cada 15 minutos. Configure essa variável no repositório com a URL pública do dashboard. Uma resposta fora de `2xx`/`3xx` abre uma issue de incidente, evitando duplicar uma issue já aberta.

## Métricas recomendadas

Acompanhe no provedor de hospedagem:

- disponibilidade e tempo de resposta do dashboard;
- taxa de respostas `5xx`;
- falhas de carregamento e erros JavaScript no navegador;
- Web Vitals: LCP, INP e CLS;
- taxa de respostas `401`/`403`, que pode indicar expiração de sessão ou tentativa de acesso indevido;
- falhas de chamadas para a API;
- falhas de deploy e tempo de build.

## Alertas iniciais

- disponibilidade abaixo de 99,5% em uma janela de 30 dias: revisar infraestrutura;
- duas verificações consecutivas sem resposta: abrir incidente;
- erro `5xx` acima de 2% por 5 minutos: investigar backend ou integração;
- aumento repentino de `401`/`403`: verificar autenticação, expiração de JWT e origem CORS;
- falha em deploy de produção: bloquear promoção seguinte até análise.

O health check confirma disponibilidade, mas não substitui captura de erros de frontend. Para stack traces e contexto de usuário, integrar Sentry, OpenTelemetry ou o serviço nativo do provedor, sem enviar tokens ou dados pessoais.
