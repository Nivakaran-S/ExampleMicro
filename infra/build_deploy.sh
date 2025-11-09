#!/bin/bash
set -e 

PROJECT_DIR=$(pwd)
KIND_CLUSTER_NAME="iot-microservices"
# Variables for AppointmentService are removed, keeping others for context/future use
APIGATEWAY_IMAGE_NAME="iot/apigateway-service:latest"
IDENTITYSERVICE_IMAGE_NAME="iot/identityservice:latest" 
NOTIFICATION_IMAGE_NAME="iot/notificationservice:latest" 


echo "--- 1. Base Image Check (Internet Dependency Guard) ---"
# ... (Base image check logic remains the same) ...
BASE_IMAGES=(
    "mcr.microsoft.com/dotnet/sdk:9.0"
    "mcr.microsoft.com/dotnet/aspnet:9.0"
    "quay.io/keycloak/keycloak:latest"
    "confluentinc/cp-zookeeper:latest"
    "confluentinc/cp-kafka:latest"
)
for img in "${BASE_IMAGES[@]}"; do
    if ! docker image inspect "$img" &> /dev/null; then
        echo "--> Missing base image: $img. Pulling now..."
        docker pull "$img"
    else
        echo "--> Base image $img is present locally."
    fi
done

echo "--- 2. Creating Kind Cluster with Port Mappings ---"
kind delete cluster --name $KIND_CLUSTER_NAME || true 
echo "--> Creating Kind Cluster..."
kind create cluster --name "$KIND_CLUSTER_NAME" --config "./kind-cluster.yaml"

echo "--- 2.5. Loading Infrastructure Images into Kind Cluster ---"
# Load Keycloak and Kafka images from local cache into the Kind node
kind load docker-image quay.io/keycloak/keycloak:latest --name "$KIND_CLUSTER_NAME"
kind load docker-image confluentinc/cp-zookeeper:latest --name "$KIND_CLUSTER_NAME"
kind load docker-image confluentinc/cp-kafka:latest --name "$KIND_CLUSTER_NAME"

echo "--- 3. Configuring and Deploying Keycloak and Kafka ---"

# --- Keycloak Realm Automation ---
echo "--> 3a. Creating Keycloak Realm ConfigMap from hospital-realm.json"
# Create ConfigMap with the key named 'hospital-realm.json'
kubectl create configmap hospital-realm-config \
    --from-file=hospital-realm.json="$PROJECT_DIR/infra/keycloak/hospital-realm.json" \
    --dry-run=client -o yaml | kubectl apply -f -
    
# --- Deploy Keycloak and Kafka ---
echo "--> 3b. Deploying Keycloak (with automated realm import) and Kafka"
kubectl apply -f "$PROJECT_DIR/infra/keycloak/keycloak-deployment.yaml"

kubectl apply -f "$PROJECT_DIR/infra/kafka/kafka-deployment.yaml"

echo "--- Waiting for Keycloak and Kafka to be ready (Timeout 300s) ---"
echo "--> Waiting for Keycloak Deployment rollout..."
kubectl rollout status deployment/keycloak --timeout=300s

echo "--> Waiting for Kafka Deployment rollout..."
kubectl rollout status deployment/kafka --timeout=300s

# --- Steps 4, 5, and 6 (AppointmentService) have been completely removed. ---

echo "--- Deployment Complete! Infrastructure Ready. ---"
echo " "
echo "--- Service Endpoints: ---"
echo "Keycloak Admin Console:      http://localhost:8080 (Login to Master realm, then switch to 'hospital' realm)"
echo "Keycloak Hospital Realm URL: http://localhost:8080/realms/hospital"
echo " "
echo "--- Next Steps: ---"
echo "1. Verify Keycloak realm: Login with user 'admin', password 'admin' into the 'master' realm, then select the new 'hospital' realm."
echo "2. Deploy the next microservice (e.g., API Gateway or Identity Service)."
echo "3. Run Next.js Frontend: cd src/Frontend/nextjs-hospital-ui && npm install && npm run dev (access on port 3000)"
echo " "
echo "To clean up: kind delete cluster --name $KIND_CLUSTER_NAME"