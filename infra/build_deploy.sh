#!/bin/bash

# ============================================================================== 
# Build and Deployment Automation Script for IoT E‑Commerce Platform
# NOTE: Execute this from the project root directory
# ==============================================================================

set -e  # Exit immediately if any command fails

# -------------------------- Constants -----------------------------------------
REGISTRY_NAME="kind-registry"
REGISTRY_PORT="5000"
K8S_NAMESPACE="iot-platform"
KIND_CLUSTER_NAME="iot-ecommerce"

# Local images for Kafka and Keycloak
LOCAL_KAFKA_IMAGE="bitnami/kafka:4.0.0-debian-12-r10"
LOCAL_KEYCLOAK_IMAGE="bitnami/keycloak:21.1.1"

# -------------------------- 1. Setup Kind Cluster -----------------------------
echo "1. Creating Kind cluster..."
kind create cluster --name $KIND_CLUSTER_NAME --config ./kind-cluster.yaml || {
  echo "Kind cluster creation failed."
  exit 1
}

kubectl create namespace $K8S_NAMESPACE 2>/dev/null || echo "Namespace $K8S_NAMESPACE already exists."

# -------------------------- 2. Load Local Images ------------------------------
echo "2. Loading local Docker images into Kind cluster..."

# Kafka
if docker image inspect $LOCAL_KAFKA_IMAGE >/dev/null 2>&1; then
  kind load docker-image $LOCAL_KAFKA_IMAGE --name $KIND_CLUSTER_NAME
else
  echo "Error: Local Kafka image $LOCAL_KAFKA_IMAGE not found."
  exit 1
fi

# Keycloak
if docker image inspect $LOCAL_KEYCLOAK_IMAGE >/dev/null 2>&1; then
  kind load docker-image $LOCAL_KEYCLOAK_IMAGE --name $KIND_CLUSTER_NAME
else
  echo "Error: Local Keycloak image $LOCAL_KEYCLOAK_IMAGE not found."
  exit 1
fi

# -------------------------- 3. Build .NET Microservice Images -----------------
echo "3. Building and loading .NET microservice images..."

# Identity Service
IDENTITY_IMAGE_TAG="${REGISTRY_NAME}:${REGISTRY_PORT}/iotecommerce/identityservice:latest"
docker build -f ./Backend/Services/IdentityService/Dockerfile . -t $IDENTITY_IMAGE_TAG
kind load docker-image $IDENTITY_IMAGE_TAG --name $KIND_CLUSTER_NAME

# API Gateway
GATEWAY_IMAGE_TAG="${REGISTRY_NAME}:${REGISTRY_PORT}/iotecommerce/apigateway:latest"
docker build -f ./Backend/ApiGateways/ApiGateway/Dockerfile . -t $GATEWAY_IMAGE_TAG
kind load docker-image $GATEWAY_IMAGE_TAG --name $KIND_CLUSTER_NAME

# Notification Service
NOTIFICATION_IMAGE_TAG="${REGISTRY_NAME}:${REGISTRY_PORT}/iotecommerce/notificationservice:latest"
docker build -f ./Backend/Services/NotificationService/Dockerfile . -t $NOTIFICATION_IMAGE_TAG
kind load docker-image $NOTIFICATION_IMAGE_TAG --name $KIND_CLUSTER_NAME

echo "All .NET images built and loaded into Kind cluster."

# -------------------------- 4. Deploy Local Images via Kubernetes --------------------------
echo "4. Deploying Kafka, Keycloak, and microservices..."

# Apply manifests that reference the local images
# These manifests must have image: LOCAL_KAFKA_IMAGE / LOCAL_KEYCLOAK_IMAGE / .NET images
kubectl apply -f infra/k8s/kafka-deployment.yaml --namespace $K8S_NAMESPACE
kubectl apply -f infra/k8s/keycloak-deployment.yaml --namespace $K8S_NAMESPACE
kubectl apply -f infra/k8s/01-api-gateway.yaml --namespace $K8S_NAMESPACE
kubectl apply -f infra/k8s/02-identity-service.yaml --namespace $K8S_NAMESPACE
kubectl apply -f infra/k8s/03-notification-service.yaml --namespace $K8S_NAMESPACE

echo "Waiting for deployments to be ready..."
kubectl wait --for=condition=ready pod -l app=kafka -n $K8S_NAMESPACE --timeout=180s
kubectl wait --for=condition=ready pod -l app=keycloak -n $K8S_NAMESPACE --timeout=180s
kubectl wait --for=condition=ready pod -l app=api-gateway -n $K8S_NAMESPACE --timeout=180s
kubectl wait --for=condition=ready pod -l app=identity-service -n $K8S_NAMESPACE --timeout=180s
kubectl wait --for=condition=ready pod -l app=notification-service -n $K8S_NAMESPACE --timeout=180s

# -------------------------- 5. Final Status Check ----------------------------
echo "5. Deployment Complete! 🚀"
echo "--- Application Endpoints ---"

GATEWAY_PORT=$(kubectl get service api-gateway-service -n $K8S_NAMESPACE -o jsonpath='{.spec.ports[0].nodePort}')
NODE_IP=$(docker inspect --format='{{ .NetworkSettings.Networks.kind.IPAddress }}' ${KIND_CLUSTER_NAME}-control-plane)

echo "Frontend (Next.js) URL: http://localhost:3000"
echo "API Gateway URL: http://127.0.0.1:$GATEWAY_PORT"
echo "Keycloak Admin URL: http://localhost:8080 (use port-forward if needed)"
echo ""
echo "--- To verify Kafka consumers, check Notification Service logs ---"
echo "kubectl logs -f deployment/notification-service-deployment -n $K8S_NAMESPACE"
echo "---"
