# KubeStore — End-to-End Three-Tier DevSecOps E-Commerce Platform on Kubernetes

A cloud-native, three-tier e-commerce microservices platform (**React.js**, **Node.js/Express**, and **MongoDB**) built and automated end-to-end with **Terraform**, **Kubernetes (Kind)**, **GitHub Actions**, **Trivy**, **GitHub Container Registry (GHCR)**, **ArgoCD**, **NGINX Ingress**, and **Prometheus + Grafana**.

---

## Architecture & Live Traffic Flow

![End-to-End DevSecOps Architecture](assets/architecture.gif)

---

## Application & Platform Capabilities

1. **Three-Tier E-Commerce Application (`Application-Code/`)**
   * **React Storefront (`frontend` — Port `3000`):** Interactive product catalog with category filtering, real-time search, shopping cart management, checkout workflow, and order history tracking.
   * **Node.js/Express REST API (`backend` — Port `3500`):** Exposes `/api/products` and `/api/orders`, automatically seeds the initial tech catalog on first boot, and implements Kubernetes `/healthz`, `/ready`, and `/started` probes.
   * **MongoDB 7.0 Persistence (`mongodb-svc` — Port `27017`):** Stores product inventory and customer orders on a `PersistentVolume` (`/data/db`) secured with Kubernetes `Secret` credentials (`authSource=admin`).
2. **Infrastructure as Code (`terraform-kind/main.tf`)**
   * Provisions a multi-node Kubernetes cluster (`1 control-plane` + `2 worker` nodes) declaratively using **Terraform** and the `kind` provider.
   * Configures `ingress-ready=true` node labels and host port mappings (`80` and `443`) for local edge traffic routing.
3. **Automated CI/CD & DevSecOps Security Pipeline (`.github/workflows/devsecops.yml`)**
   * **Filesystem & IaC Scanning:** Runs **Trivy** (`aquasecurity/trivy-action@v0.36.0`) on every push to catch vulnerabilities and misconfigurations before building.
   * **Multi-Architecture Container Builds:** Uses **Docker Buildx** and **QEMU** to compile cross-platform images (`linux/amd64` and `linux/arm64`) for both frontend and backend services.
   * **Container Image CVE Scanning:** Scans built Docker images with **Trivy** prior to registry push.
   * **Immutable Tagging & GitOps Sync:** Pushes images to **GitHub Container Registry (`ghcr.io`)** tagged with the Git commit SHA and updates `Kubernetes-Manifests-file/` automatically without triggering recursive CI loops.
4. **GitOps Continuous Delivery (`argocd/application.yaml`)**
   * **ArgoCD** continuously monitors `Kubernetes-Manifests-file/` on `main` with `automated` sync, resource `prune: true`, and `selfHeal: true`.
5. **Observability & Monitoring (`monitoring` namespace)**
   * Deploys **`kube-prometheus-stack`** (Prometheus + Grafana) via Helm for real-time cluster health, CPU/memory metrics, and pod telemetry.

---

## Repository Structure

```text
├── Application-Code/
│   ├── frontend/                 # React.js KubeStore UI & Dockerfile
│   └── backend/                  # Node.js/Express REST API & Dockerfile
├── Kubernetes-Manifests-file/
│   ├── Frontend/                 # Frontend Deployment & ClusterIP Service
│   ├── Backend/                  # Backend Deployment (health probes) & Service
│   ├── Database/                 # MongoDB 7.0 Deployment, PV, PVC, Secret & Service
│   └── ingress.yaml              # NGINX Ingress routing rules (/ and /api)
├── terraform-kind/
│   └── main.tf                   # Terraform configuration for 3-node K8s cluster
├── argocd/
│   └── application.yaml          # Declarative ArgoCD GitOps Application
├── assets/
│   └── architecture.gif          # Animated moving-traffic architecture diagram
└── .github/workflows/
    └── devsecops.yml             # CI/CD pipeline (Trivy, Buildx, GHCR, GitOps sync)
```

---

## Quick Start Guide

### 1. Provision the Kubernetes Cluster with Terraform
```bash
cd terraform-kind
terraform init
terraform apply -auto-approve
```

### 2. Install Platform Controllers via Helm
```bash
# NGINX Ingress Controller
helm repo add ingress-nginx https://github.io
helm install ingress-nginx ingress-nginx/ingress-nginx --namespace ingress-nginx --create-namespace \
  --set controller.hostPort.enabled=true --set controller.service.type=NodePort \
  --set controller.watchIngressWithoutClass=true --set-string 'controller.nodeSelector.ingress-ready=true' \
  --set 'controller.tolerations.key=node-role.kubernetes.io/control-plane' \
  --set 'controller.tolerations.operator=Equal' --set 'controller.tolerations.effect=NoSchedule'

# ArgoCD GitOps Controller
helm repo add argo https://github.io
helm install argocd argo/argo-cd --namespace argocd --create-namespace

# Prometheus & Grafana Observability Stack
helm repo add prometheus-community https://github.io
helm install monitoring prometheus-community/kube-prometheus-stack --namespace monitoring --create-namespace --set alertmanager.enabled=false
```

### 3. Deploy KubeStore via ArgoCD
```bash
kubectl apply -f argocd/application.yaml
```

### 4. Access Dashboards & Services
* **KubeStore Web App:** `http://127.0.0.1`
* **ArgoCD Dashboard:** `kubectl port-forward svc/argocd-server -n argocd 8080:443` → `https://localhost:8080`
* **Grafana Dashboards:** `kubectl port-forward svc/monitoring-grafana -n monitoring 3000:80` → `http://localhost:3000`
* **Public Tunnel Access:** `ssh -p 443 -R0:127.0.0.1:80 a.pinggy.io`
