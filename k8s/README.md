# Kubernetes

Os arquivos em `k8s/base/` fornecem uma base de Deployment e Service para o dashboard. Eles não criam recursos nem publicam imagens.

## Antes de aplicar

1. Publique a imagem com uma tag imutável baseada no SHA do commit ou use um digest OCI. Substitua o marcador em `deployment.yaml` pela referência exata da imagem publicada; evite `:latest`.
2. Construa a imagem com `NEXT_PUBLIC_API_URL` apontando para a URL pública correta da API. Essa variável é incorporada ao bundle durante o build; alterar apenas uma variável no Pod não muda o valor já compilado.
3. Valide e aplique:

```sh
kubectl kustomize k8s/base
kubectl apply -k k8s/base
kubectl rollout status deployment/loja-roupas-dashboard
```

Configure Ingress/TLS, domínio, política de rede, requests/limits e observabilidade conforme o cluster. O Service é interno (ClusterIP); exponha o dashboard por um Ingress ou gateway gerenciado. O readiness/liveness usa a rota `/login`.
