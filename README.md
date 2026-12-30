# KubeZon — End-to-End Three-Tier DevSecOps E-Commerce Platform on Kubernetes

**KubeZon** is a cloud-native, Amazon-style three-tier e-commerce microservices platform (**React.js**, **Node.js/Express**, and **MongoDB**) built and automated end-to-end with **Terraform**, **Kubernetes (Kind)**, **GitHub Actions**, **Trivy**, **GitHub Container Registry (GHCR)**, **ArgoCD**, **NGINX Ingress**, and **Prometheus + Grafana**.

---

## Architecture & Live Traffic Flow

![KubeZon DevSecOps Architecture](assets/architecture.gif)

---

## Key Features & Platform Architecture

1. **KubeZon Three-Tier E-Commerce Application (`Application-Code/`)**
   * **React Storefront (`kubezon-frontend` — Port `3000`):** Amazon-inspired dark/gold storefront with category filtering, real-time search, Prime delivery filtering, product specification modals, verified customer ratings & reviews, persistent wishlist, multi-item cart with GST calculation, and live order tracking/cancellation.
   * **Node.js/Express REST API (`kubezon-backend` — Port `3500`):** Exposes `/api/products`, `/api/products/:id/reviews`, `/api/orders`, and `/api/orders/:id/cancel` with automatic catalog seeding, live inventory deduction, and Kubernetes `/healthz`, `/ready`, and `/started` probes.
   * **MongoDB 7.0 Persistence (`mongodb-svc` — Port `27017`):** Persists product inventory, customer reviews, and orders on a `PersistentVolume` (`/data/db`) secured with Kubernetes `Secret` credentials (`authSource=admin`).
2. **Infrastructure as Code (`terraform-kind/main.tf`)**
   * Provisions a 3-node Kubernetes cluster (`1 control-plane` + `2 worker` nodes) declaratively using **Terraform** and the `kind` provider with host port mappings (`80` and `443`).
3. **Automated CI/CD & DevSecOps Security Pipeline (`.github/workflows/devsecops.yml`)**
   * **Filesystem & IaC Scanning:** Runs **Trivy** (`aquasecurity/trivy-action@v0.36.0`) on every commit to detect vulnerabilities and misconfigurations.
   * **Multi-Architecture Container Builds:** Uses **Docker Buildx** and **QEMU** to build cross-platform images (`linux/amd64` and `linux/arm64`) for `kubezon-frontend` and `kubezon-backend`.
   * **Container Image CVE Scanning:** Scans compiled Docker images with **Trivy** prior to pushing to **GHCR (`ghcr.io`)**.
   * **GitOps Auto-Sync:** Tags images with the Git commit SHA and updates `Kubernetes-Manifests-file/` automatically without triggering recursive CI loops.
4. **GitOps Continuous Delivery (`argocd/application.yaml`)**
   * **ArgoCD** continuously reconciles `Kubernetes-Manifests-file/` on `main` with `automated` sync, resource `prune: true`, and `selfHeal: true`.
5. **Observability & Monitoring (`monitoring` namespace)**
   * Deploys **`kube-prometheus-stack`** (Prometheus + Grafana) via Helm for real-time cluster telemetry and pod resource metrics.

---

## Quick Start Guide

### 1. Provision the Kubernetes Cluster
```bash
cd terraform-kind
terraform init
terraform apply -auto-approve
```

### 2. Deploy KubeZon via ArgoCD
```bash
kubectl apply -f argocd/application.yaml
```

### 3. Access Dashboards & Live Storefront
* **KubeZon Storefront:** `http://127.0.0.1`
* **ArgoCD Dashboard:** `kubectl port-forward svc/argocd-server -n argocd 8080:443` → `https://localhost:8080`
* **Grafana Dashboards:** `kubectl port-forward svc/monitoring-grafana -n monitoring 3000:80` → `http://localhost:3000`
* **Public Tunnel Access:** `ssh -p 443 -R0:127.0.0.1:80 a.pinggy.io`
