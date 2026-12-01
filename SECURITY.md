# Política de segurança

## Reporte responsável

Não publique vulnerabilidades, tokens, credenciais ou dados pessoais em issues públicas. Use o [recurso privado de Security Advisories](https://github.com/JaibsonMatias/dashboard-loja-roupas/security/advisories/new) do GitHub para enviar um relatório.

Inclua, quando possível:

- descrição do impacto;
- passos para reproduzir;
- versão ou commit afetado;
- evidências sem dados sensíveis;
- sugestão de correção.

O dashboard não deve armazenar segredos em variáveis `NEXT_PUBLIC_*`. Tokens de acesso devem ser tratados como credenciais e revogados se forem expostos.

## Escopo

A política cobre o código deste repositório, seus workflows e o cliente de integração com a API.
