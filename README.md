# DevVerse — Containerized MERN Stack Blog Application with CI/CD Automation

**Course**: Web Application Projects with React (CSE 3395)  
**Program**: B.Tech CSIT – 5th Semester  
**Academic Year**: 2026–2027  
**Assignment 4**: Containerization, Cloud Deployment, and CI/CD Automation of a MERN Stack Blog Application  
**Author**: Aryan Bharti  

---

## 🚀 Project Overview

**DevVerse** is a full-stack MERN application containerized using Docker and Docker Compose, with TanStack Query (React Query v5) managing client-side caching and API state synchronization. The application is completely automated with GitHub Actions for Continuous Integration (CI) and Continuous Deployment (CD) to Google Cloud Run and Docker Hub.

### Architectural Stack

- **Frontend**: React 18 (Vite), TanStack Query v5, React Router v6, Tailwind CSS, Lucide Icons, served via production Nginx reverse proxy.
- **Backend**: Node.js & Express.js REST API, Mongoose ORM, Helmet security headers, CORS, Morgan logger.
- **Database**: MongoDB 7.0 with persistent volume storage and Atlas cloud database support.
- **Containerization**: Multi-stage production `Dockerfile`s for frontend and backend, with optimized `.dockerignore` files and Docker Compose orchestration.
- **CI/CD Pipeline**: GitHub Actions workflows for automated dependency installation, ESLint checking, Jest + Supertest integration tests with in-memory MongoDB, automated Docker Hub image publishing, and serverless Google Cloud Run deployment.

---

## 📦 Directory Structure

```text
mern-/
├── .github/
│   └── workflows/
│       ├── ci.yml                 # CI: Linting & Unit/Integration Tests
│       └── cd.yml                 # CD: Build, Push to Docker Hub & Cloud Run Deploy
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # Mongoose database connection
│   │   │   └── seed.js            # Sample blog articles seeder
│   │   ├── controllers/
│   │   │   └── postController.js  # CRUD controller handlers
│   │   ├── middleware/
│   │   │   └── errorHandler.js    # Centralized error handler
│   │   ├── models/
│   │   │   └── Post.js            # Mongoose schema with readTime pre-save hook
│   │   ├── routes/
│   │   │   └── postRoutes.js      # RESTful routing declarations
│   │   ├── app.js                 # Express application configuration
│   │   └── server.js              # Server entry point with graceful shutdown
│   ├── tests/
│   │   └── post.test.js           # Integration test suite (Supertest + MongoMemoryServer)
│   ├── .dockerignore              # Ignore rules for backend build context
│   ├── .env.example               # Environment variables template
│   ├── .eslintrc.json             # Backend ESLint configuration
│   ├── Dockerfile                 # Production Dockerfile (node:20-alpine)
│   ├── jest.config.js             # Jest testing configuration
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── postsApi.js        # TanStack Query API fetchers & mutation callers
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Sticky navigation header
│   │   │   ├── PostCard.jsx       # Article card with like mutation & tags
│   │   │   ├── PostForm.jsx       # Reusable create/edit form
│   │   │   └── Spinner.jsx        # Loading indicator
│   │   ├── pages/
│   │   │   ├── HomePage.jsx       # Feed with categories, search, & pagination
│   │   │   ├── PostDetailPage.jsx # Full article view with delete & like
│   │   │   ├── CreatePostPage.jsx # New article creator
│   │   │   └── EditPostPage.jsx   # Article editor
│   │   ├── App.jsx                # Client router configuration
│   │   ├── index.css              # Tailwind CSS directives
│   │   └── main.jsx               # React entry point with QueryClientProvider
│   ├── .dockerignore              # Ignore rules for frontend build context
│   ├── .eslintrc.cjs              # Frontend ESLint configuration
│   ├── Dockerfile                 # Multi-stage Dockerfile (build -> nginx:alpine)
│   ├── nginx.conf                 # Nginx SPA fallback & /api reverse proxy configuration
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── docker-compose.yml             # Local multi-service orchestration
├── docker-compose.prod.yml        # Production Docker Hub orchestration
├── .gitignore
├── README.md
└── REPORT.md                      # Comprehensive academic submission report
```

---

## 🐳 Quick Start with Docker Compose

Ensure Docker and Docker Compose are installed and running.

### 1. Clone & Start Containers
```bash
# Clone the repository
git clone https://github.com/Aryanbharti214/mern-blog-app.git
cd mern-blog-app

# Build and launch services in detached mode
docker-compose up -d --build
```

### 2. Verify Service Status
```bash
docker ps --filter "name=mern-blog"
```

Expected output:
| Service | Container Name | Status | Port Mapping |
| :--- | :--- | :--- | :--- |
| **Frontend** | `mern-blog-frontend` | Up (healthy) | `0.0.0.0:3000->80/tcp` |
| **Backend** | `mern-blog-backend` | Up (healthy) | `0.0.0.0:5001->5000/tcp` |
| **Database** | `mern-blog-database` | Up (healthy) | `0.0.0.0:27017->27017/tcp` |

*Note: Host port `5001` is mapped to container port `5000` to prevent conflicts with macOS AirPlay Receiver (`ControlCenter`). Within the Docker virtual bridge network (`mern-network`), the frontend communicates directly with `backend:5000` via Nginx reverse proxy.*

### 3. Seed Sample Articles
```bash
node backend/src/config/seed.js
```

### 4. Access the Application
- **Frontend Web UI**: [http://localhost:3000](http://localhost:3000)
- **Backend API Health Check**: [http://localhost:5001/health](http://localhost:5001/health) or [http://localhost:3000/health](http://localhost:3000/health)
- **REST API Endpoints**: [http://localhost:5001/api/posts](http://localhost:5001/api/posts)

---

## 🧪 Testing and Linting

Both frontend and backend include automated linting and test suites configured for CI:

```bash
# Backend linting and integration tests
cd backend
npm run lint
npm test

# Frontend linting and production build test
cd ../frontend
npm run lint
npm run build
```

---

## 🔄 CI/CD Automation (GitHub Actions)

### 1. Continuous Integration (`.github/workflows/ci.yml`)
- Triggered on every `push` and `pull_request` to `main`.
- **Backend CI**: Sets up Node.js 20, installs dependencies with `npm ci`, runs `eslint`, and executes integration tests against in-memory MongoDB using `MongoMemoryServer`.
- **Frontend CI**: Sets up Node.js 20, runs `eslint`, and compiles the production bundle with `vite build`.

### 2. Continuous Delivery & Deployment (`.github/workflows/cd.yml`)
- Triggered on every commit/merge to `main`.
- **Docker Hub Publishing**: Uses Buildx to build and push tagged images (`latest` and `$GITHUB_SHA`) to Docker Hub:
  - `docker.io/<DOCKERHUB_USERNAME>/mern-blog-backend:latest`
  - `docker.io/<DOCKERHUB_USERNAME>/mern-blog-frontend:latest`
- **Google Cloud Run Deployment**:
  - Authenticates securely via GCP Service Account Key (`GCP_SA_KEY`).
  - Deploys the backend container to Cloud Run with environment variables (`MONGO_URI`, `PORT=5000`).
  - Captures the live backend Cloud Run URL and injects it as `VITE_API_URL` when deploying the frontend container.

---

## 🔑 Required GitHub Secrets

To enable the automated CD pipeline, configure the following secrets in your GitHub repository (**Settings > Secrets and variables > Actions**):

| Secret Name | Description | Example Value |
| :--- | :--- | :--- |
| `DOCKERHUB_USERNAME` | Docker Hub username | `aryanbharti214` |
| `DOCKERHUB_TOKEN` | Docker Hub Personal Access Token | `dckr_pat_...` |
| `GCP_PROJECT_ID` | Google Cloud Platform Project ID | `mern-blog-prod` |
| `GCP_SA_KEY` | GCP Service Account JSON Key (Base64 or raw JSON) | `{"type": "service_account", ...}` |
| `MONGO_URI` | MongoDB Atlas Production Connection String | `mongodb+srv://admin:pass@cluster0.mongodb.net/blogdb?retryWrites=true&w=majority` |

---

## 📄 Academic Submission Document

A comprehensive academic report covering all assignment criteria, system architecture, challenges encountered, and execution evidence is provided in [`REPORT.md`](file:///Users/aryanbharti/Desktop/mern-/REPORT.md).
