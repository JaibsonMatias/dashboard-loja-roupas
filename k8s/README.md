# Kubernetes

Os arquivos em `k8s/base/` fornecem uma base de Deployment e Service para o dashboard. Eles não criam recursos nem publicam imagens.

## Antes de aplicar

1. Publique a imagem com digest OCI ou tag imutável vinculada ao SHA do commit. Substitua o marcador em `deployment.yaml` pela referência exata publicada; não use `:latest`.
2. Construa a imagem com `NEXT_PUBLIC_API_URL` apontando para a URL pública correta da API. Essa variável é incorporada ao bundle durante o build; alterar apenas uma variável no Pod não muda o valor já compilado.
3. Renderize e revise os manifests:

```sh
kubectl kustomize k8s/base
kubectl diff -k k8s/base
```

A aplicação real deve ocorrer somente após aprovação operacional:

```sh
kubectl apply -k k8s/base
kubectl rollout status deployment/loja-roupas-dashboard
```

Configure Ingress/TLS, domínio, política de rede, requests/limits e observabilidade conforme o cluster. O Service é interno (ClusterIP); exponha o dashboard por um Ingress ou gateway gerenciado. O readiness/liveness usa a rota `/api/health`, que verifica a disponibilidade do processo Next.js sem depender de autenticação ou de serviços externos.

A compatibilidade com OpenShift ainda precisa ser validada no cluster de destino, especialmente UID arbitrário, SCC e permissões de escrita exigidas pela imagem. A renderização Kustomize no CI não substitui essa validação.

## Ambiente local k3d

Este overlay instala o dashboard no namespace `loja-roupas-local`, reutilizando o cluster criado pelo repositório do backend. Execute primeiro `sh scripts/k3d-up.sh` no repositório `Projeto_Loja_De_Roupas_backend`; isso prepara PostgreSQL e API. Em seguida, na raiz deste repositório, execute:

```sh
sh scripts/k3d-up.sh
```

O script constrói a imagem com `NEXT_PUBLIC_API_URL=http://localhost:8080`, importa a imagem no k3d e aplica o overlay. A URL é incorporada ao bundle durante o build, por isso o script fixa a URL de port-forward local. Mantenha dois terminais encaminhando os serviços:

```sh
kubectl port-forward -n loja-roupas-local svc/loja-roupas-api 8080:8080
kubectl port-forward -n loja-roupas-local svc/loja-roupas-dashboard 3000:3000
```

Acesse `http://localhost:3000`. Este ambiente é exclusivamente local, não cria Ingress ou LoadBalancer e não provisiona recursos cloud. Para produção, construa uma imagem imutável com a URL pública correta da API e configure TLS, domínio, políticas de rede e observabilidade no cluster de destino.

## Escalabilidade opcional

Para um cluster que já tenha Metrics Server configurado, existe um overlay separado em `k8s/overlays/autoscaling`. Ele habilita HPA com mínimo de 2 e máximo de 5 réplicas, usando CPU e memória como sinais, além de um PodDisruptionBudget que mantém pelo menos um Pod disponível durante interrupções voluntárias.

Renderize e revise antes de aplicar:

```sh
kubectl kustomize k8s/overlays/autoscaling
kubectl diff -k k8s/overlays/autoscaling
```

O HPA depende de métricas válidas do Metrics Server e de capacidade disponível no cluster. O overlay não é usado pelo ambiente k3d local, que mantém uma réplica para reduzir consumo de recursos. O backend continua com uma réplica enquanto uploads dependerem de volume `ReadWriteOnce`; escalar a API exige armazenamento compartilhado e validação de concorrência.
