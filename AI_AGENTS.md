# Agentes de engenharia

Este repositório utiliza doze perfis especializados do GitHub Copilot, definidos em `.github/agents/`. São instruções para sessões de agente; não são processos autônomos em segundo plano nem executam ações sem uma sessão, ferramentas e permissões disponíveis.

| Perfil | Responsabilidade |
| --- | --- |
| Desenvolvedor | Manutenção, correções e melhorias incrementais |
| Testes e Qualidade | Testes unitários, integração, E2E e regressões |
| GitHub e Versionamento | Branches, commits e Pull Requests |
| DevOps e Kubernetes | Coordenação técnica da entrega e operação |
| Segurança | Revisão AppSec, vulnerabilidades e hardening |
| Infraestrutura como Código | Terraform, Ansible e CloudFormation |
| Containers e Plataformas | Docker, Kubernetes e OpenShift |
| CI/CD e Entrega | GitHub Actions, Jenkins, builds e gates de entrega |
| Observabilidade e SRE | Prometheus, Grafana, Datadog, logs, traces, alertas e confiabilidade |
| Correção de Erros e Recuperação | Reproduzir bugs, corrigir causas raiz, tratar falhas e prevenir regressões |
| Engenharia de Métricas | Instrumentação e validação de métricas técnicas e de negócio |
| Engenharia de Erros | Diagnóstico, contratos de erro, resiliência e recuperação segura |

## Fluxo de trabalho

1. Segurança avalia riscos e registra achados verificáveis.
2. Infraestrutura como Código identifica dependências cloud e propõe mudanças reproduzíveis.
3. Desenvolvimento implementa correções pequenas e revisáveis.
4. Testes e Qualidade cria/ajusta testes e executa as verificações.
5. Containers e Plataformas valida imagens, manifests e políticas de execução.
6. CI/CD e Entrega verifica pipelines, artefatos e gates.
7. Observabilidade define sinais, alertas e runbooks compatíveis com os serviços existentes.
8. DevOps coordena dependências, rollback e prontidão operacional.
9. Correção de Erros e Recuperação reproduz falhas, corrige causas raiz e adiciona testes de regressão.\n10. GitHub e Versionamento organiza branch, commits e Pull Request para revisão humana.

## Regras de segurança e colaboração

- Nunca trabalhar diretamente na `main`.
- Nunca mesclar Pull Requests ou publicar em produção sem autorização explícita.
- Nunca incluir credenciais, tokens, state de Terraform ou dados reais nos arquivos do repositório.
- Não remover ou enfraquecer testes, autenticação, autorização ou validações para ocultar regressões.
- Não executar testes de exploração contra produção ou terceiros.
- Não duplicar workflows existentes; os pipelines atuais em `.github/workflows/` continuam sendo a referência.
- Relatar comandos realmente executados e resultados observados.
- Mudanças que exijam rotação de segredos, permissões administrativas, credenciais cloud ou configuração de produção devem ser encaminhadas para intervenção humana.
- Perfis de agente não equivalem a serviços autônomos: automações recorrentes exigem workflows, runners, credenciais e gatilhos configurados separadamente.

## CI e testes

Revise `.github/workflows/quality.yml`, `codeql.yml`, `deploy.yml` e `monitoring.yml` antes de alterar pipelines. PRs devem passar pelas validações automatizadas apropriadas à stack. Jenkins só deve ser introduzido quando houver uma instância administrada e necessidade concreta; GitHub Actions permanece a automação existente.

## Infraestrutura e plataformas

Terraform, Ansible e CloudFormation só devem ser implementados após identificar provedor, ambientes, backend de state, locking e estratégia de credenciais. Kubernetes/OpenShift exige validação no cluster de destino; renderizar manifests no CI não comprova que o cluster está pronto. Nunca executar `apply`, `destroy` ou deploy real sem aprovação.

## Observabilidade

Os arquivos e workflows existentes podem validar disponibilidade e documentar recomendações, mas não comprovam que Prometheus, Grafana ou Datadog estejam instalados. Configure exporters, endpoints, dashboards, alertas e destinos somente após confirmar ambiente, privacidade, retenção e custos.

## Kubernetes

Os manifests em `k8s/base/` são uma base de implantação. Antes de usar um cluster, ajuste a imagem para digest/tag imutável publicada, crie os Secrets necessários fora do Git e valide os manifests no ambiente de destino. A criação destes arquivos não executa deploy.

## Testes locais obrigatórios

1. Execute `npm ci`, `npm test`, `npm run test:coverage`, `npm run lint`, `npm run build` e `npm run e2e`.
2. Use `npm run verify:local` para executar a sequência principal.
3. Diferencie E2E com mocks de smoke test integrado com backend e banco locais.
4. Registre comandos, resultados observados, commit e limitações. Não declare execução que não ocorreu.
