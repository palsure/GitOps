const express = require('express');
const router = express.Router();
const client = require('prom-client');

// Create a Registry to register metrics
const register = new client.Registry();

// Add default metrics (CPU, memory, etc.)
client.collectDefaultMetrics({ register });

// Custom metrics
const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'path', 'status'],
  registers: [register]
});

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'path', 'status'],
  buckets: [0.001, 0.005, 0.015, 0.05, 0.1, 0.5, 1, 5],
  registers: [register]
});

const itemsTotal = new client.Gauge({
  name: 'items_total',
  help: 'Total number of items in the store',
  registers: [register]
});

/**
 * GET /metrics - Prometheus metrics endpoint
 */
router.get('/', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).json({ error: 'Failed to collect metrics' });
  }
});

// Export metrics for use in other modules
module.exports = router;
module.exports.httpRequestsTotal = httpRequestsTotal;
module.exports.httpRequestDuration = httpRequestDuration;
module.exports.itemsTotal = itemsTotal;
module.exports.register = register;

