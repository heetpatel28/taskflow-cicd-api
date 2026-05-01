const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(helmet());
app.use(cors());
app.use(express.json());

// Skip request logging during tests to keep output clean
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// ---------------------------------------------------------------------------
// In-memory task store (replace with a real DB in production)
// ---------------------------------------------------------------------------
let tasks = [
  { id: 1, title: 'Set up CI/CD pipeline', completed: true },
  { id: 2, title: 'Write unit tests', completed: false },
  { id: 3, title: 'Configure Docker build', completed: false },
];
let nextId = 4;

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

/** Root — service info */
app.get('/', (_req, res) => {
  res.json({
    service: 'TaskFlow API',
    version: '1.0.0',
    description: 'A simple Task Manager REST API — CI/CD demo',
    endpoints: {
      health: 'GET /api/health',
      tasks: 'GET /api/tasks',
      createTask: 'POST /api/tasks',
      getTask: 'GET /api/tasks/:id',
      updateTask: 'PUT /api/tasks/:id',
      deleteTask: 'DELETE /api/tasks/:id',
    },
  });
});

/** Health check — used by Docker HEALTHCHECK & load balancers */
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/** List all tasks */
app.get('/api/tasks', (_req, res) => {
  res.json({ count: tasks.length, tasks });
});

/** Get a single task by ID */
app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === parseInt(req.params.id, 10));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

/** Create a new task */
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
  }

  const task = {
    id: nextId++,
    title: title.trim(),
    completed: false,
  };

  tasks.push(task);
  res.status(201).json(task);
});

/** Update an existing task */
app.put('/api/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === parseInt(req.params.id, 10));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { title, completed } = req.body;
  if (title !== undefined) task.title = title.trim();
  if (completed !== undefined) task.completed = Boolean(completed);

  res.json(task);
});

/** Delete a task */
app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex((t) => t.id === parseInt(req.params.id, 10));
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks.splice(index, 1);
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// 404 handler
// ---------------------------------------------------------------------------
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ---------------------------------------------------------------------------
// Global error handler
// ---------------------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Export for testing (supertest) — the server.js file handles .listen()
module.exports = app;
