# Kubernetes Beginner Lab Solution

This repo contains a tiny Node.js HTTP app, Docker image, Kubernetes manifests, and a simple GitHub Actions workflow that match the steps from the lab handout. It runs locally with Docker Desktop or Minikube and shows `Hello from Kubernetes!`.

## Prerequisites
- Docker Desktop with Kubernetes enabled **or** Minikube
- `kubectl`
- Node.js 18+ (only for running tests locally)

## Repo Layout
- `server.js` / `src/server.js` – simple HTTP server (root message and `/healthz` + `/readyz`)
- `Dockerfile` – builds `kube-lab-app:v1`
- `k8s/deployment.yaml` and `k8s/service.yaml` – Deployment (2 replicas) and NodePort Service
- `.github/workflows/ci.yml` – installs dependencies and runs tests on pushes/PRs
- `tests/app.test.js` – basic response and health checks

## Run and Test Locally (without containers)
```bash
npm install
npm test
npm start   # opens http://localhost:8080
```

## Build and Run the Docker Image (Task 2)
```bash
docker build -t kube-lab-app:v1 .
docker run -p 8080:8080 kube-lab-app:v1
# Visit http://localhost:8080 -> Hello from Kubernetes! (env: local)
```

## Kubernetes Manifests (Task 4)
`k8s/deployment.yaml` creates `kube-lab-deployment` with 2 pods using image `kube-lab-app:v1`, exposes port 8080, sets small CPU/memory limits, and adds liveness/readiness probes.  
`k8s/service.yaml` exposes a NodePort service `kube-lab-service` on port 8080 (nodePort 30080).

## Enable a Local Cluster (Task 5)
- **Docker Desktop:** Settings → Kubernetes → Enable
- **Minikube:** `minikube start`

## Load Image for Minikube (Task 6)
```
minikube image load kube-lab-app:v1
```
Docker Desktop shares the Docker engine, so no extra step there.

## Deploy to Kubernetes (Task 7)
```bash
kubectl apply -f k8s/
kubectl get pods
kubectl get svc
```
You should see 2 running pods and `kube-lab-service` listening on `30080`.

## Access the App (Task 8)
- Docker Desktop: `http://localhost:30080`
- Minikube: `minikube service kube-lab-service`

## Break and Fix Drill (Task 9)
Try a common mistake, observe failures, then fix:
1. Edit `k8s/deployment.yaml` and temporarily change `containerPort` to `9999` (wrong).
2. `kubectl apply -f k8s/`
3. Inspect: `kubectl logs <pod>` and `kubectl describe pod <pod>` (you will see readiness probe failures).
4. Restore `containerPort: 8080`, reapply, confirm pods become `Running`.

## CI Workflow (Task 10)
`.github/workflows/ci.yml` runs on every push/PR:
- `npm install`
- `npm test`
This keeps the app and tests green before you push images or manifests.

## Rolling Update to v2 (Challenge)
1. Change the message in `src/server.js` (or set `APP_MESSAGE`) to `Hello v2!`.
2. Rebuild: `docker build -t kube-lab-app:v2 .`
3. If using Minikube: `minikube image load kube-lab-app:v2`
4. Update Deployment:  
   `kubectl set image deployment/kube-lab-deployment kube-lab-app=kube-lab-app:v2`
5. Watch rollout: `kubectl rollout status deployment/kube-lab-deployment`
6. Roll back if needed: `kubectl rollout undo deployment/kube-lab-deployment`

## Scaling (Challenge)
```bash
kubectl scale deployment kube-lab-deployment --replicas=5
kubectl get pods
kubectl scale deployment kube-lab-deployment --replicas=1
```

## Optional Config and Probes
- Environment overrides: `APP_ENV` and `APP_MESSAGE` (set in the Deployment). You can swap `value` for a `configMapKeyRef` if you create a ConfigMap named `app-config`.
- Health endpoints: `/healthz` (liveness) and `/readyz` (readiness) are preconfigured in the manifest.

## Clean Up
```bash
kubectl delete -f k8s/
docker rm -f $(docker ps -q --filter ancestor=kube-lab-app:v1) 2>$null
```
