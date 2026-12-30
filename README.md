# End-to-End Three-Tier DevSecOps Platform on Kubernetes

A cloud-native, three-tier microservices platform (**React.js**, **Node.js/Express**, and **MongoDB**) built and automated end-to-end with **Terraform**, **Kubernetes (Kind)**, **GitHub Actions**, **Trivy**, **GitHub Container Registry (GHCR)**, **ArgoCD**, **NGINX Ingress**, and **Prometheus + Grafana**.

---

## Architecture & Live Traffic Flow

![End-to-End DevSecOps Architecture](assets/architecture.gif)

---

## Core Platform Capabilities

1. **Infrastructure as Code (`terraform-kind/main.tf`)**
   * Provisions a multi-node Kubernetes cluster (`1 control-plane` + `2 worker` nodes) declaratively using **Terraform** and the `kind` provider.
   * Configures node labels (`ingress-ready=true`) and host port mappings (`80` and `443`) for local edge traffic routing.
2. **Automated CI/CD & DevSecOps Security Pipeline (`.github/workflows/devsecops.yml`)**
   * **Filesystem & IaC Scanning:** Runs **Trivy** (`aquasecurity/trivy-action@v0.36.0`) on every commit to detect misconfigurations and vulnerabilities before building.
   * **Multi-Architecture Container Builds:** Uses **Docker Buildx** and **QEMU** to build cross-platform images (`linux/amd64` and `linux/arm64`) for both the React frontend and Node.js backend.
   * **Container Image CVE Scanning:** Scans compiled Docker images with **Trivy** prior to registry publication.
   * **Immutable Image Tagging & GitOps Trigger:** Pushes verified images to **GitHub Container Registry (`ghcr.io`)** tagged with the Git commit SHA and automatically updates `Kubernetes-Manifests-file/` via `sed` without triggering recursive CI loops.
3. **GitOps Continuous Delivery (`argocd/application.yaml`)**
   * Uses **ArgoCD** to continuously monitor `Kubernetes-Manifests-file/` on the `main` branch.
   * Enforces declarative state with `automated` sync, resource `prune: true`, and `selfHeal: true` to automatically reconcile configuration drift.
4. **Three-Tier Microservices & Networking (`Kubernetes-Manifests-file/`)**
   * **Edge Routing:** **NGINX Ingress Controller** routes `/` to the React UI and `/api` to the backend REST API.
   * **Frontend Tier:** Stateless React.js deployment configured for environment-agnostic API routing (`/api/tasks`).
   * **Backend Tier:** Scalable Node.js/Express API (`2 replicas`) with Kubernetes `livenessProbe`, `readinessProbe`, and `startupProbe` health checks.
   * **Database Tier:** **MongoDB 7.0** backed by a `PersistentVolume` and `PersistentVolumeClaim` (`/data/db`) with Kubernetes `Secret`-managed authentication (`authSource=admin`).
5. **Observability & Monitoring (`monitoring` namespace)**
   * Deploys **`kube-prometheus-stack`** (Prometheus + Grafana) via Helm for real-time cluster health, resource utilization, and pod-level telemetry.

---

## Repository Structure

```text
├── Application-Code/
│   ├── frontend/                 # React.js UI source code & Dockerfile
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
  --set 'controller.tolerations[0].key=node-role.kubernetes.io/control-plane' \
  --set 'controller.tolerations[0].operator=Equal' --set 'controller.tolerations[0].effect=NoSchedule'

# ArgoCD GitOps Controller
helm repo add argo https://github.io
helm install argocd argo/argo-cd --namespace argocd --create-namespace

# Prometheus & Grafana Observability Stack
helm repo add prometheus-community https://github.io
helm install monitoring prometheus-community/kube-prometheus-stack --namespace monitoring --create-namespace --set alertmanager.enabled=false
```

### 3. Deploy the Three-Tier Application via ArgoCD
```bash
kubectl apply -f argocd/application.yaml
```

### 4. Access Dashboards & Services
* **Web Application:** `http://localhost`
* **ArgoCD Dashboard:** `kubectl port-forward svc/argocd-server -n argocd 8080:443` → `https://localhost:8080`
* **Grafana Dashboards:** `kubectl port-forward svc/monitoring-grafana -n monitoring 3000:80` → `http://localhost:3000`
* **Public Tunnel Access:** `cloudflared tunnel --url http://localhost:80`
