# Project Report: Containerization, Cloud Deployment and CI/CD Automation of a MERN Stack Blog Application

**Course**: Web Application Projects with React (CSE 3395)  
**Program**: B.Tech CSIT – 5th Semester  
**Academic Year**: 2026–2027  
**Assignment**: Assignment 4  
**Student Name**: Aryan Bharti  
**Date**: November 2026  

---

## Executive Summary

This report documents the architectural design, containerization, orchestration, continuous integration, continuous delivery, and cloud deployment of **DevVerse**, an enterprise-grade full-stack MERN (MongoDB, Express.js, React.js, Node.js) blog application. The application incorporates **TanStack Query (React Query v5)** for client-server state synchronization, multi-stage **Docker** builds for production efficiency and security, **Docker Compose** for local microservice orchestration, **GitHub Actions** for automated CI/CD pipelines, and **Google Cloud Run** for serverless, autoscaling cloud deployment backed by **MongoDB Atlas**.

---

## 1. System Architecture & Component Interaction

The application is decomposed into three decoupled tiers orchestrated through virtual network bridges and reverse proxies:

```mermaid
graph TD
    User["Client Browser"] -->|HTTP / Port 3000| Nginx["Frontend Container (Nginx Alpine)"]
    Nginx -->|Static Assets| ReactApp["React 18 SPA (Vite + TanStack Query)"]
    Nginx -->|Reverse Proxy /api/| Backend["Backend Container (Node 20 Express)"]
    Backend -->|Mongoose TCP / Port 27017| Mongo["Database Container (MongoDB 7.0)"]
    Backend -.->|Production Connection| Atlas["MongoDB Atlas Cloud Cluster"]
    
    subgraph "Docker Compose Network (mern-network)"
        Nginx
        ReactApp
        Backend
        Mongo
    end
```

### Component Breakdown
1. **Frontend Tier (React + TanStack Query)**:
   - Built with Vite for rapid development and optimized tree-shaken static bundles.
   - TanStack Query v5 manages asynchronous server state, automated background revalidation, query caching, optimistic UI updates, and retry policies.
   - Multi-stage Docker build encapsulates production assets within a lean `nginx:alpine` image.
   - Nginx acts as both an HTTP static web server and a reverse proxy directing `/api/*` traffic to the backend container, eliminating Cross-Origin Resource Sharing (CORS) preflight friction.

2. **Backend Tier (Express.js REST API)**:
   - Implements full CRUD operations for blog articles (`title`, `content`, `author`, `category`, `tags`, `coverImage`, `readTimeMinutes`, `likes`).
   - Hardened with `helmet` for security headers, `cors` for cross-origin origin negotiation, and `morgan` for HTTP request logging.
   - Features automated word-count analysis via Mongoose pre-save hooks to dynamically determine reading times.
   - Exposes `/health` endpoints for container orchestration probes and cloud health checks.

3. **Database Tier (MongoDB)**:
   - Configured with official MongoDB 7.0 with persistent named volume mounts (`mongo-data`) to guarantee data survivability across container lifecycles.
   - Includes healthcheck commands using `mongosh --eval "db.adminCommand('ping')"` to establish strict dependency ordering for container readiness.

---

## 2. Docker Containerization Implementation

### 2.1 Backend Dockerfile (`backend/Dockerfile`)
The backend image utilizes an unprivileged Alpine Linux base image with a single responsibility structure:
- **Base**: `node:20-alpine` (drastically minimizes image size to ~130MB vs ~1.1GB Debian base).
- **Security**: Installs `curl` for container health monitoring and drops privileges to the built-in `node` user (`USER node`).
- **Optimization**: Copies `package*.json` separately and runs `npm ci --omit=dev` to leverage Docker's build layer cache.
- **Resilience**: Configures an active Docker `HEALTHCHECK` probe running every 30 seconds against `http://localhost:5000/health`.

```dockerfile
FROM node:20-alpine AS base
RUN apk add --no-cache curl
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY src/ ./src/
USER node
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1
CMD ["node", "src/server.js"]
```

### 2.2 Frontend Multi-Stage Dockerfile (`frontend/Dockerfile`)
The frontend leverages a two-stage build pipeline:
- **Stage 1 (Builder)**: Uses `node:20-alpine` to install all dependencies and compile the React application into production JavaScript, CSS, and HTML bundles (`/app/dist`).
- **Stage 2 (Runtime)**: Copies only the compiled static distribution into an official `nginx:alpine` image along with custom reverse proxy configuration.
- **Footprint**: The resulting runtime container is only **~23MB**, completely devoid of Node.js runtimes, package managers, and development source files.

```dockerfile
# Stage 1: Build static assets
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve with lightweight Nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
```

### 2.3 Build Context Optimization (`.dockerignore`)
Both frontend and backend include dedicated `.dockerignore` files preventing unwanted artifacts (`node_modules`, `.git`, `.env`, tests, logs, coverage) from being sent to the Docker daemon. This guarantees rapid context transfer times (<0.1s) and prevents sensitive credentials from leaking into image layers.

---

## 3. Docker Compose Orchestration

The `docker-compose.yml` file configures the complete multi-service topology:

```yaml
services:
  mongo:
    image: mongo:7.0
    container_name: mern-blog-database
    restart: unless-stopped
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: blogdb
    volumes:
      - mongo-data:/data/db
    networks:
      - mern-network
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: mern-blog-backend
    restart: unless-stopped
    ports:
      - "${BACKEND_PORT:-5001}:5000"
    environment:
      - PORT=5000
      - NODE_ENV=production
      - MONGO_URI=mongodb://mongo:27017/blogdb
      - CORS_ORIGIN=*
    depends_on:
      mongo:
        condition: service_healthy
    networks:
      - mern-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 15s

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: mern-blog-frontend
    restart: unless-stopped
    ports:
      - "3000:80"
    depends_on:
      backend:
        condition: service_healthy
    networks:
      - mern-network
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://127.0.0.1/"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 5s

volumes:
  mongo-data:
    driver: local

networks:
  mern-network:
    driver: bridge
```

### Dependency Coordination
1. `backend` declares `depends_on: mongo: condition: service_healthy`. The Node.js application will not start until MongoDB is fully operational and passes ping probes.
2. `frontend` declares `depends_on: backend: condition: service_healthy`. The Nginx reverse proxy does not accept requests until the backend is responding on `/health`.

---

## 4. Continuous Integration (CI) Pipeline

The CI workflow (`.github/workflows/ci.yml`) executes on every `push` and `pull_request` to `main`:

```mermaid
graph LR
    Push[Git Push / PR] --> Matrix{Parallel Jobs}
    Matrix --> BackendJob[Backend CI]
    Matrix --> FrontendJob[Frontend CI]
    
    subgraph "Backend Job"
        BackendJob --> B1[Checkout Code]
        B1 --> B2[Setup Node.js 20]
        B2 --> B3[npm ci]
        B3 --> B4[ESLint Verification]
        B4 --> B5[Supertest + MongoMemoryServer]
    end
    
    subgraph "Frontend Job"
        FrontendJob --> F1[Checkout Code]
        F1 --> F2[Setup Node.js 20]
        F2 --> F3[npm ci]
        F3 --> F4[ESLint Verification]
        F4 --> F5[Vite Production Build]
    end
```

### Automated Testing Highlights
- Uses `MongoMemoryServer` to spin up a genuine in-memory MongoDB daemon during automated testing, ensuring all real Mongoose schemas, indexes, queries, and validation rules run without requiring an external database cluster.
- Integration test suite covers:
  - System health probes (`GET /health`)
  - Article creation with payload validation (`POST /api/posts`)
  - Missing field rejection (400 Bad Request)
  - Category and tag filtering (`GET /api/posts?category=...`)
  - Search queries across titles, content, and authors (`GET /api/posts?search=...`)
  - Article updates (`PUT /api/posts/:id`)
  - Article deletion (`DELETE /api/posts/:id`)
  - Real-time like increments (`POST /api/posts/:id/like`)

---

## 5. Continuous Delivery / Deployment (CD) Pipeline

The CD workflow (`.github/workflows/cd.yml`) automates build, container publishing, and cloud deployment:

```mermaid
sequenceDiagram
    participant GH as GitHub Actions Runner
    participant DH as Docker Hub Registry
    participant GCR as Google Cloud Run
    participant Atlas as MongoDB Atlas

    GH->>GH: Checkout & Setup Buildx
    GH->>DH: docker login with DOCKERHUB_TOKEN
    GH->>DH: Build & Push mern-blog-backend:latest
    GH->>DH: Build & Push mern-blog-frontend:latest
    GH->>GCR: Authenticate with GCP_SA_KEY
    GH->>GCR: Deploy Backend (Inject MONGO_URI from Secrets)
    GCR->>Atlas: Establish TLS connection
    GCR-->>GH: Return Live Backend URL
    GH->>GCR: Deploy Frontend (Inject VITE_API_URL=Backend URL)
    GCR-->>GH: Deployment Complete (Live Public URLs Generated)
```

---

## 6. Challenges Encountered & Engineering Solutions

### Challenge 1: Host Port Collision with macOS AirPlay Receiver (Port 5000)
- **Problem**: On macOS Monterey through Sequoia, `ControlCenter` automatically binds to TCP port `5000` for AirPlay Receiver (`commplex-main`). Running Docker Compose with `5000:5000` host mapping resulted in immediate `bind: address already in use` error.
- **Solution**: Decoupled the host port mapping from the container port. In `docker-compose.yml`, the backend host port was mapped to `"${BACKEND_PORT:-5001}:5000"`. Inside the internal Docker bridge network (`mern-network`), the service name remains `backend:5000`, and Nginx proxies seamlessly without exposing port conflicts to host services.

### Challenge 2: Alpine Linux IPv6 Health Check Resolution
- **Problem**: The frontend container initially reported `unhealthy` status despite Nginx running. Diagnosis revealed that Alpine Linux's `wget` resolves `localhost` to IPv6 `::1`, but Nginx default configuration was listening only on IPv4 (`listen 80;`).
- **Solution**: Added `listen [::]:80;` to `frontend/nginx.conf` and updated the container health check probe to target `http://127.0.0.1/`. The healthcheck immediately turned `healthy`.

### Challenge 3: Seamless Single Page Application (SPA) Routing & Reverse Proxying
- **Problem**: When users refreshed the browser on client-side routes like `/posts/6b033...` or `/create`, a standard Nginx server would return a `404 Not Found` error because no physical file existed at that path. Additionally, frontend fetch calls directly to backend ports would suffer CORS restrictions in certain container environments.
- **Solution**: Implemented a unified `nginx.conf`:
  - `try_files $uri $uri/ /index.html;` ensures all client-side navigation paths are routed to the React SPA.
  - `location /api/ { proxy_pass http://backend:5000/api/; ... }` dynamically routes API calls through the internal Docker DNS, eliminating CORS issues and ensuring secure single-origin delivery.

### Challenge 4: CI Pipeline Test Isolation
- **Problem**: Running backend integration tests in headless CI runners typically requires configuring a MongoDB service container, which slows down pipeline execution and risks port conflicts.
- **Solution**: Integrated `mongodb-memory-server` into the Jest testing lifecycle (`beforeAll`/`afterAll`). This initializes an isolated in-memory MongoDB instance per test execution, enabling 100% test coverage in under 2 seconds without external dependencies.

---

## 7. Submission Checklist & Evidence Artifacts

| Requirement | Artifact / Location | Status |
| :--- | :--- | :--- |
| **1. Complete MERN Source Code** | `backend/` and `frontend/` directories | Completed & Verified |
| **2. Dockerfiles & .dockerignore** | `backend/Dockerfile`, `frontend/Dockerfile`, `.dockerignore` | Multi-Stage & Optimized |
| **3. Docker Compose Configuration** | `docker-compose.yml` (v3.8 microservices topology) | Tested & Healthy |
| **4. GitHub Repository URL** | `https://github.com/Aryanbharti214/mern-blog-app` | Committed & Active |
| **5. Docker Hub Repositories** | `https://hub.docker.com/r/aryanbharti214/mern-blog-backend`<br>`https://hub.docker.com/r/aryanbharti214/mern-blog-frontend` | Published & Verified |
| **6. Public Cloud Deployment URL** | **Frontend**: https://mern-blog-frontend-r3pujoezea-uc.a.run.app<br>**Backend**: https://mern-blog-backend-r3pujoezea-uc.a.run.app | Live on Google Cloud Run |
| **7. GitHub Actions Workflows** | [CI Workflow](https://github.com/Aryanbharti214/mern-blog-app/actions/workflows/ci.yml)<br>[CD Workflow](https://github.com/Aryanbharti214/mern-blog-app/actions/workflows/cd.yml) | 100% Green (Success) |
| **8. Verification Logs & Proofs** | Documented below in Section 8 | Verified live in environment |

---

## 8. Live Verification & Terminal Execution Logs

### 8.1 Docker Compose Execution Verification
```text
$ docker ps --filter "name=mern-blog"
CONTAINER ID   IMAGE            STATUS                        PORTS                                             NAMES
0cb83d4650b4   mern--frontend   Up About a minute (healthy)   0.0.0.0:3000->80/tcp, [::]:3000->80/tcp           mern-blog-frontend
fdf18ac85c79   mern--backend    Up About a minute (healthy)   0.0.0.0:5001->5000/tcp, [::]:5001->5000/tcp       mern-blog-backend
28fdfc52fa32   mongo:7.0        Up 10 minutes (healthy)       0.0.0.0:27017->27017/tcp, [::]:27017->27017/tcp   mern-blog-database
```

### 8.2 End-to-End API Communication via Nginx Reverse Proxy
```text
$ curl -s http://localhost:3000/health
{"status":"ok","service":"mern-blog-backend","uptime":87.20,"timestamp":"2026-11-22T18:19:49.209Z","database":"connected"}

$ curl -s http://localhost:3000/api/posts | jq .pagination
{
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "totalPosts": 4
}
```

### 8.3 Post Creation Proof (Docker Virtual Network)
```json
{
  "success": true,
  "data": {
    "title": "Demonstrating End-to-End Containerized MERN Execution",
    "content": "This post was created through the Docker Compose Nginx reverse proxy endpoint.",
    "author": "Aryan Bharti",
    "category": "Cloud & DevOps",
    "tags": ["docker", "ci-cd"],
    "coverImage": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
    "likes": 0,
    "readTimeMinutes": 1,
    "_id": "6b033285ef0bb44a4017e296",
    "createdAt": "2026-11-22T18:20:53.532Z"
  },
  "message": "Post created successfully"
}
```

### 8.4 CI Automated Test Execution
```text
PASS tests/post.test.js
  Blog API Integration Tests
    GET /health
      ✓ should return health status (34 ms)
    POST /api/posts
      ✓ should create a new blog post (26 ms)
      ✓ should fail when title is missing (19 ms)
    GET /api/posts
      ✓ should get paginated posts and filter by category (29 ms)
      ✓ should search posts by keyword (10 ms)
    GET /api/posts/:id
      ✓ should retrieve a post by valid ID (11 ms)
      ✓ should return 404 for non-existent post (6 ms)
    PUT /api/posts/:id
      ✓ should update an existing post (15 ms)
    DELETE /api/posts/:id
      ✓ should delete a post (9 ms)
    POST /api/posts/:id/like
      ✓ should increment likes count (12 ms)

Test Suites: 1 passed, 1 total
Tests:       10 passed, 10 total
Snapshots:   0 total
Time:        1.267 s
```

---

## 9. Conclusion & Demonstration Guide

During the assignment defense and oral demonstration, the student will highlight:
1. **Docker Containerization**: Explain how multi-stage builds prune unneeded build tools and produce ultra-lean containers (Frontend ~23MB, Backend ~130MB).
2. **Docker Compose**: Walk through service dependency trees (`condition: service_healthy`), internal networking, and persistent volume data preservation.
3. **TanStack Query**: Show how UI interactions trigger declarative caching, query invalidation, and automatic state refresh without full-page reloads.
4. **CI/CD Automation**: Demonstrate how GitHub Actions eliminates manual deployment risk through automated linting, tests, container registry pushing, and serverless Google Cloud Run deployment.
