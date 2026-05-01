const request = require('supertest');
const app = require('../src/app');

describe('TaskFlow API', () => {

  // -----------------------------------------------------------------------
  // Root
  // -----------------------------------------------------------------------
  describe('GET /', () => {
    it('should return service info', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toBe(200);
      expect(res.body.service).toBe('TaskFlow API');
      expect(res.body.version).toBe('1.0.0');
      expect(res.body.endpoints).toBeDefined();
    });
  });

  // -----------------------------------------------------------------------
  // Health Check
  // -----------------------------------------------------------------------
  describe('GET /api/health', () => {
    it('should return healthy status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('healthy');
      expect(res.body.uptime).toBeDefined();
      expect(res.body.timestamp).toBeDefined();
    });
  });

  // -----------------------------------------------------------------------
  // List Tasks
  // -----------------------------------------------------------------------
  describe('GET /api/tasks', () => {
    it('should return an array of tasks', async () => {
      const res = await request(app).get('/api/tasks');
      expect(res.statusCode).toBe(200);
      expect(res.body.tasks).toBeInstanceOf(Array);
      expect(res.body.count).toBeGreaterThanOrEqual(0);
    });
  });

  // -----------------------------------------------------------------------
  // Get Single Task
  // -----------------------------------------------------------------------
  describe('GET /api/tasks/:id', () => {
    it('should return a single task by id', async () => {
      const res = await request(app).get('/api/tasks/1');
      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(1);
      expect(res.body.title).toBeDefined();
    });

    it('should return 404 for non-existent task', async () => {
      const res = await request(app).get('/api/tasks/9999');
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
    });
  });

  // -----------------------------------------------------------------------
  // Create Task
  // -----------------------------------------------------------------------
  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ title: 'Integration test task' });

      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe('Integration test task');
      expect(res.body.completed).toBe(false);
      expect(res.body.id).toBeDefined();
    });

    it('should reject task without title', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain('Title is required');
    });

    it('should reject task with empty title', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ title: '   ' });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain('Title is required');
    });
  });

  // -----------------------------------------------------------------------
  // Update Task
  // -----------------------------------------------------------------------
  describe('PUT /api/tasks/:id', () => {
    it('should update an existing task', async () => {
      const res = await request(app)
        .put('/api/tasks/1')
        .send({ title: 'Updated title', completed: true });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Updated title');
      expect(res.body.completed).toBe(true);
    });

    it('should return 404 for non-existent task', async () => {
      const res = await request(app)
        .put('/api/tasks/9999')
        .send({ title: 'Nope' });

      expect(res.statusCode).toBe(404);
    });
  });

  // -----------------------------------------------------------------------
  // Delete Task
  // -----------------------------------------------------------------------
  describe('DELETE /api/tasks/:id', () => {
    it('should delete an existing task', async () => {
      // First, create a task to delete
      const createRes = await request(app)
        .post('/api/tasks')
        .send({ title: 'Task to delete' });

      const taskId = createRes.body.id;

      const res = await request(app).delete(`/api/tasks/${taskId}`);
      expect(res.statusCode).toBe(204);

      // Verify it's gone
      const getRes = await request(app).get(`/api/tasks/${taskId}`);
      expect(getRes.statusCode).toBe(404);
    });

    it('should return 404 for non-existent task', async () => {
      const res = await request(app).delete('/api/tasks/9999');
      expect(res.statusCode).toBe(404);
    });
  });

  // -----------------------------------------------------------------------
  // 404 Handler
  // -----------------------------------------------------------------------
  describe('Unknown routes', () => {
    it('should return 404 for unknown routes', async () => {
      const res = await request(app).get('/api/nonexistent');
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Route not found');
    });
  });

});
