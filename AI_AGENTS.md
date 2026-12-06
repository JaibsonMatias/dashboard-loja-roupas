# Agentes de engenharia

Este repositório utiliza cinco perfis especializados do GitHub Copilot, definidos em `.github/agents/`.

| Perfil | Responsabilidade |
| --- | --- |
| Desenvolvedor | Manutenção, correções e melhorias incrementais |
| Testes e Qualidade | Testes unitários, integração, E2E e regressões |
| GitHub e Versionamento | Branches, commits e Pull Requests |
| DevOps e Kubernetes | CI/CD, Docker, manifests e operação |
| Segurança | Revisão AppSec, vulnerabilidades, dependências, autenticação, APIs e infraestrutura |

## Fluxo de trabalho

1. O agente de segurança avalia os riscos e registra achados verificáveis.
2. O agente desenvolvedor implementa correções pequenas e revisáveis.
3. O agente de testes cria ou ajusta os testes e executa as verificações.
4. O agente DevOps valida o impacto nos pipelines, imagens e manifests.
5. O agente GitHub organiza a branch, commits e Pull Request.
6. A integração depende dos checks obrigatórios e da revisão humana.

## Regras de segurança e colaboração

- Nunca trabalhar diretamente na `main`.
- Nunca mesclar Pull Requests ou publicar em produção sem autorização explícita.
- Nunca incluir credenciais, tokens ou dados reais nos arquivos do repositório.
- Não remover ou enfraquecer testes, autenticação, autorização ou validações para ocultar regressões.
- Não executar testes de exploração contra produção ou terceiros.
- Não duplicar workflows existentes; os pipelines atuais em `.github/workflows/` continuam sendo a referência.
- Relatar comandos realmente executados e resultados observados.
- Mudanças que exijam rotação de segredos, permissões administrativas ou configuração de produção devem ser encaminhadas para intervenção humana.

## CI e testes

Os workflows existentes em `.github/workflows/quality.yml`, `codeql.yml` e `deploy.yml` devem ser revisados antes de qualquer alteração. Pull Requests devem passar pela validação automatizada apropriada ao projeto.

## Kubernetes

Os manifests em `k8s/base/` são uma base de implantação. Antes de usar um cluster, ajuste a imagem para o registry real, crie os Secrets necessários e valide os manifests no ambiente de destino. A criação destes arquivos não executa deploy.
