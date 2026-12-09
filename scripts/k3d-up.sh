#!/usr/bin/env sh
set -eu

CLUSTER_NAME="${K3D_CLUSTER_NAME:-loja-roupas-local}"
IMAGE_NAME="${LOJA_DASHBOARD_IMAGE:-loja-roupas-dashboard:local}"
NAMESPACE="loja-roupas-local"

for command in k3d docker kubectl; do
  if ! command -v "$command" >/dev/null 2>&1; then
    echo "Required command not found: $command" >&2
    exit 1
  fi
done

if ! k3d cluster list | awk 'NR > 1 {print $1}' | grep -Fxq "$CLUSTER_NAME"; then
  k3d cluster create "$CLUSTER_NAME" --agents 1 --wait
fi
if ! k3d cluster list | awk 'NR > 1 {print $1}' | grep -Fxq "$CLUSTER_NAME"; then
  echo "The k3d cluster '$CLUSTER_NAME' does not exist."
  echo "Run scripts/k3d-up.sh in Projeto_Loja_De_Roupas_backend first."
  exit 1
fi
kubectl config use-context "k3d-$CLUSTER_NAME"

if ! kubectl get service loja-roupas-api -n "$NAMESPACE" >/dev/null 2>&1; then
  echo "The backend API is not installed in $NAMESPACE."
  echo "Run scripts/k3d-up.sh in Projeto_Loja_De_Roupas_backend first."
  exit 1
fi

kubectl rollout status deployment/loja-roupas-api -n "$NAMESPACE" --timeout=240s

docker build \
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:8080 \
  -t "$IMAGE_NAME" .
k3d image import "$IMAGE_NAME" --cluster "$CLUSTER_NAME"
kubectl apply -k k8s/overlays/k3d-dev
kubectl rollout status deployment/loja-roupas-dashboard -n "$NAMESPACE" --timeout=240s

printf '\nDashboard pronto. Em outro terminal execute:\n'
printf 'kubectl port-forward -n %s svc/loja-roupas-dashboard 3000:3000\n' "$NAMESPACE"
printf 'A API deve estar encaminhada em localhost:8080.\n'
