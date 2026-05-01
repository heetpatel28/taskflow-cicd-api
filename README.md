# 🚀 TaskFlow API — CI/CD Pipeline with Jenkins

A production-grade CI/CD pipeline for a Node.js REST API, featuring declarative Jenkins Pipeline, multi-stage Docker builds, and Trivy security scanning.

> Built to demonstrate real-world DevOps practices aligned with **PHP/Node.js** stacks.

---

## 📋 Pipeline Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────┐    ┌─────────┐    ┌──────────────┐    ┌─────────────┐    ┌──────────┐
│  Checkout    │───▶│   Install   │───▶│  Lint   │───▶│  Test   │───▶│ Docker Build │───▶│ Trivy Scan  │───▶│  Deploy  │
│  (Git)       │    │  (npm ci)   │    │(ESLint) │    │ (Jest)  │    │ (Multi-stage)│    │ (Security)  │    │ (Docker) │
└─────────────┘    └─────────────┘    └─────────┘    └─────────┘    └──────────────┘    └─────────────┘    └──────────┘
```

## 🛠️ Tech Stack

| Component         | Technology                     |
|-------------------|--------------------------------|
| **Application**   | Node.js 20 + Express           |
| **Linting**       | ESLint                         |
| **Testing**       | Jest + Supertest               |
| **Container**     | Docker (multi-stage build)     |
| **Security Scan** | Trivy (Aqua Security)          |
| **CI/CD**         | Jenkins (Declarative Pipeline) |
| **Infrastructure**| Docker Compose (Jenkins + DinD)|

---

## 📁 Project Structure

```
CICD/
├── src/
│   ├── app.js              # Express app (routes, middleware)
│   └── server.js           # Server entry point
├── tests/
│   └── app.test.js         # Jest integration tests (13 tests)
├── jenkins/
│   ├── Dockerfile          # Custom Jenkins image (Node.js + Docker CLI + Trivy)
│   ├── docker-compose.yml  # Jenkins + DinD stack
│   └── plugins.txt         # Auto-installed Jenkins plugins
├── Dockerfile              # Multi-stage app Docker build
├── .dockerignore           # Docker context exclusions
├── Jenkinsfile             # Declarative pipeline (7 stages)
├── .eslintrc.json          # Linting rules
├── .env.example            # Environment template
├── .gitignore
├── package.json
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites

- **Docker** & **Docker Compose** installed
- **Git** installed

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd CICD
```

### 2. Run the app locally (without Jenkins)

```bash
npm install
npm run lint        # ESLint check
npm test            # Run all 13 tests
npm start           # Start on http://localhost:3000
```

### 3. Start Jenkins + Docker-in-Docker

```bash
cd jenkins
docker-compose up -d --build
```

Wait 2-3 minutes for the initial build, then open:

🌐 **Jenkins UI** → [http://localhost:8080](http://localhost:8080)

### 4. Get the initial admin password

```bash
docker exec jenkins-controller cat /var/jenkins_home/secrets/initialAdminPassword
```

### 5. Create a Pipeline Job

1. Click **New Item** → name it `taskflow-pipeline` → select **Pipeline**
2. Under **Pipeline**:
   - **Definition**: `Pipeline script from SCM`
   - **SCM**: Git
   - **Repository URL**: your repo URL (or local path)
   - **Script Path**: `Jenkinsfile`
3. Click **Save** → **Build Now**

---

## 🔍 API Endpoints

| Method   | Endpoint          | Description          |
|----------|-------------------|----------------------|
| `GET`    | `/`               | Service info         |
| `GET`    | `/api/health`     | Health check         |
| `GET`    | `/api/tasks`      | List all tasks       |
| `GET`    | `/api/tasks/:id`  | Get task by ID       |
| `POST`   | `/api/tasks`      | Create a new task    |
| `PUT`    | `/api/tasks/:id`  | Update a task        |
| `DELETE` | `/api/tasks/:id`  | Delete a task        |

### Example

```bash
# Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Jenkins pipelines"}'

# List all tasks
curl http://localhost:3000/api/tasks
```

---

## 🔒 Trivy Security Scan

The pipeline runs [Trivy](https://trivy.dev/) on the built Docker image to detect vulnerabilities:

- Scans for **HIGH** and **CRITICAL** severity issues
- Outputs a human-readable table in the Jenkins console
- Archives a JSON report (`trivy-report.json`) as a build artifact
- Currently set to `--exit-code 0` (report-only mode)

To **fail the build** on vulnerabilities, change `--exit-code 0` to `--exit-code 1` in the Jenkinsfile.

---

## 🐳 Docker Build Details

The app uses a **multi-stage Dockerfile**:

| Stage         | Purpose                              |
|---------------|--------------------------------------|
| `builder`     | Install all deps, run lint & tests   |
| `production`  | Minimal image with prod deps only    |

Key features:
- Non-root user (`appuser`) for security
- Docker `HEALTHCHECK` for orchestrator integration
- Only production dependencies in the final image
- `npm cache clean --force` for smaller image size

---

## ⚙️ Jenkins Configuration Notes

### NodeJS Tool Configuration

The Jenkinsfile references `nodejs 'NodeJS-20'`. To configure this:

1. Go to **Manage Jenkins** → **Tools**
2. Under **NodeJS installations**, click **Add NodeJS**
3. Name: `NodeJS-20`, Version: `20.x`
4. Save

### Docker Hub Push (Optional)

To push images to Docker Hub, uncomment the push stage in the Jenkinsfile and:

1. Go to **Manage Jenkins** → **Credentials**
2. Add Docker Hub credentials (ID: `dockerhub-credentials`)
3. Update `DOCKER_IMAGE` to `your-dockerhub-user/taskflow-api`

---

## 🛑 Troubleshooting

| Issue | Solution |
|-------|----------|
| Jenkins can't connect to Docker | Check DinD container is running: `docker ps \| grep dind` |
| `NodeJS-20` tool not found | Configure NodeJS in Jenkins Tools (see above) |
| Permission denied on Docker socket | Ensure Jenkins user is in the `docker` group |
| Tests timeout | Increase Jest timeout in `package.json` |
| Trivy DB download slow | Pre-pull with `trivy image --download-db-only` |

---

## 📄 License

MIT © Heet
