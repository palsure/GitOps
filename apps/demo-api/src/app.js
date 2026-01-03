const express = require('express');
const healthRoutes = require('./routes/health');
const itemRoutes = require('./routes/items');
const metricsRoutes = require('./routes/metrics');
const { requestLogger, errorHandler } = require('./middleware');
const logger = require('./utils/logger');

const app = express();

// Middleware
app.use(express.json());
app.use(requestLogger);

// Routes
app.use('/health', healthRoutes);
app.use('/ready', healthRoutes);
app.use('/metrics', metricsRoutes);
app.use('/api/items', itemRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Demo API',
    version: '1.0.0',
    description: 'Unified GitOps Platform - PlatformCon 2026',
    platform: 'api',
    language: 'Node.js',
    framework: 'Express',
    endpoints: {
      health: '/health',
      ready: '/ready',
      metrics: '/metrics',
      items: '/api/items'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Error handler
app.use(errorHandler);

module.exports = app;

