/**
 * Server entry point — starts the Express application.
 * Separated from app.js so supertest can import the app without binding a port.
 */

require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const server = app.listen(PORT, HOST, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║   TaskFlow API is running!               ║
  ║   → http://${HOST}:${PORT}               ║
  ║   → Environment: ${process.env.NODE_ENV || 'development'}       ║
  ╚══════════════════════════════════════════╝
  `);
});

// Graceful shutdown
const shutdown = (signal) => {
  console.log(`\n${signal} received — shutting down gracefully…`);
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
