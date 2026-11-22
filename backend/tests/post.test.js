const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Post = require('../src/models/Post');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Post.deleteMany({});
});

describe('Blog API Integration Tests', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.database).toBe('connected');
    });
  });

  describe('POST /api/posts', () => {
    it('should create a new blog post', async () => {
      const payload = {
        title: 'Mastering Docker and Kubernetes',
        content: 'Containerization is a game changer for modern cloud native applications.',
        author: 'Aryan Bharti',
        category: 'Cloud & DevOps',
        tags: ['docker', 'devops', 'kubernetes'],
      };

      const res = await request(app).post('/api/posts').send(payload);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe(payload.title);
      expect(res.body.data.tags).toContain('docker');
      expect(res.body.data.readTimeMinutes).toBeGreaterThanOrEqual(1);
    });

    it('should fail when title is missing', async () => {
      const payload = {
        content: 'Some random content without title',
      };

      const res = await request(app).post('/api/posts').send(payload);

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/posts', () => {
    it('should get paginated posts and filter by category', async () => {
      await Post.create([
        {
          title: 'React 19 Overview',
          content: 'Details about React compiler and actions.',
          category: 'Web Development',
          tags: ['react', 'frontend'],
        },
        {
          title: 'Dockerizing MERN Stack',
          content: 'Step by step guide to containerize Node and React.',
          category: 'Cloud & DevOps',
          tags: ['docker'],
        },
      ]);

      const resAll = await request(app).get('/api/posts');
      expect(resAll.statusCode).toBe(200);
      expect(resAll.body.success).toBe(true);
      expect(resAll.body.count).toBe(2);

      const resFilter = await request(app).get('/api/posts?category=Cloud%20%26%20DevOps');
      expect(resFilter.statusCode).toBe(200);
      expect(resFilter.body.count).toBe(1);
      expect(resFilter.body.data[0].title).toBe('Dockerizing MERN Stack');
    });

    it('should search posts by keyword', async () => {
      await Post.create([
        {
          title: 'Understanding TanStack Query',
          content: 'State management and server cache sync.',
          category: 'Web Development',
        },
      ]);

      const res = await request(app).get('/api/posts?search=TanStack');
      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.data[0].title).toContain('TanStack');
    });
  });

  describe('GET /api/posts/:id', () => {
    it('should retrieve a post by valid ID', async () => {
      const created = await Post.create({
        title: 'CI/CD with GitHub Actions',
        content: 'Automating build, test and deployment workflows.',
        category: 'Cloud & DevOps',
      });

      const res = await request(app).get(`/api/posts/${created._id}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.title).toBe(created.title);
    });

    it('should return 404 for non-existent post', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/api/posts/${fakeId}`);
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/posts/:id', () => {
    it('should update an existing post', async () => {
      const post = await Post.create({
        title: 'Initial Title',
        content: 'Initial Content',
        category: 'Technology',
      });

      const res = await request(app)
        .put(`/api/posts/${post._id}`)
        .send({ title: 'Updated Title' });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.title).toBe('Updated Title');
    });
  });

  describe('DELETE /api/posts/:id', () => {
    it('should delete a post', async () => {
      const post = await Post.create({
        title: 'To Be Deleted',
        content: 'Content here',
        category: 'Technology',
      });

      const res = await request(app).delete(`/api/posts/${post._id}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      const findRes = await Post.findById(post._id);
      expect(findRes).toBeNull();
    });
  });

  describe('POST /api/posts/:id/like', () => {
    it('should increment likes count', async () => {
      const post = await Post.create({
        title: 'Likeable Post',
        content: 'Great insights',
        category: 'Technology',
        likes: 0,
      });

      const res = await request(app).post(`/api/posts/${post._id}/like`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.likes).toBe(1);
    });
  });
});
