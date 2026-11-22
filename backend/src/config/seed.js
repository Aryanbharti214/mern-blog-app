require('dotenv').config();
const mongoose = require('mongoose');
const Post = require('../models/Post');

const samplePosts = [
  {
    title: 'Containerizing MERN Applications with Docker & Docker Compose',
    content: `Containerization ensures environment consistency across development, testing, and production phases.

In this guide, we explore how to containerize a full-stack MERN (MongoDB, Express, React, Node.js) application using multi-stage Docker builds and orchestrate them using Docker Compose.

### Key Advantages of Multi-stage Docker Builds:
1. Drastic reduction in image footprint (from ~1GB down to ~25MB using Nginx Alpine).
2. Elimination of build tools and dev dependencies from the final production image.
3. Enhanced security profile by running containers with unprivileged users.`,
    author: 'Aryan Bharti',
    category: 'Cloud & DevOps',
    tags: ['docker', 'devops', 'mern', 'containers'],
    coverImage: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?auto=format&fit=crop&w=1200&q=80',
    likes: 12,
  },
  {
    title: 'Efficient State Management with TanStack Query v5',
    content: `TanStack Query (formerly React Query) is an asynchronous state management library for React.

It replaces standard useEffect + useState boilerplate by providing:
- Declarative data fetching and automated caching
- Background stale data revalidation
- Optimistic UI updates
- Automated retry logic on network disruption

Integrating TanStack Query into our MERN Blog frontend reduced state management code by over 60% while significantly boosting responsiveness.`,
    author: 'Aryan Bharti',
    category: 'React & Node',
    tags: ['react', 'tanstack-query', 'frontend'],
    coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1200&q=80',
    likes: 8,
  },
  {
    title: 'Automating CI/CD Pipelines with GitHub Actions and Google Cloud Run',
    content: `Continuous Integration and Continuous Deployment (CI/CD) pipelines eliminate human error in shipping code.

Using GitHub Actions, every git push triggers:
1. Automated unit and integration testing against in-memory MongoDB.
2. Code linting to ensure compliance with Airbnb/standard code conventions.
3. Automated Docker image build and push to Docker Hub.
4. Serverless zero-downtime deployment to Google Cloud Run.`,
    author: 'Aryan Bharti',
    category: 'Cloud & DevOps',
    tags: ['github-actions', 'gcp', 'cloud-run', 'ci-cd'],
    coverImage: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=1200&q=80',
    likes: 15,
  },
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/blogdb';
    await mongoose.connect(mongoUri);
    console.log('[Seed] Connected to MongoDB at', mongoUri);

    const count = await Post.countDocuments();
    if (count === 0) {
      await Post.insertMany(samplePosts);
      console.log(`[Seed] Successfully seeded ${samplePosts.length} initial articles!`);
    } else {
      console.log(`[Seed] Database already contains ${count} posts. Skipping seed.`);
    }

    await mongoose.disconnect();
    console.log('[Seed] Completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]', err);
    process.exit(1);
  }
};

seedDB();
