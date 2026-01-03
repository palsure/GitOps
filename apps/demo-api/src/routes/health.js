const express = require('express');
const router = express.Router();

// In-memory state for readiness simulation
let isReady = true;

/**
 * Liveness probe - always returns 200 if the process is running
 */
router.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * Readiness probe - returns 200 if the service is ready to accept traffic
 */
router.get('/ready', (req, res) => {
  if (isReady) {
    res.json({
      status: 'ready',
      timestamp: new Date().toISOString()
    });
  } else {
    res.status(503).json({
      status: 'not ready',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Detailed health check with dependency status
 */
router.get('/detailed', (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    checks: {
      memory: {
        status: 'pass',
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB'
      }
    }
  };

  res.json(health);
});

// Admin endpoint to toggle readiness (for demo purposes)
router.post('/ready/toggle', (req, res) => {
  isReady = !isReady;
  res.json({
    status: isReady ? 'ready' : 'not ready',
    message: `Readiness toggled to ${isReady}`
  });
});

module.exports = router;

