/**
 * Smoke Tests for Demo API
 * GitOps Workshop - PlatformCon 2026
 * 
 * These tests verify that the deployed application is functioning correctly.
 * They are designed to be run against a live deployment (dev, staging, or production).
 */

const BASE_URL = process.env.API_URL || 'http://localhost:3000';

// Simple fetch wrapper with timeout
async function fetchWithTimeout(url, options = {}, timeout = 5000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

describe('Demo API Smoke Tests', () => {
  describe('Health Endpoints', () => {
    test('GET /health returns healthy status', async () => {
      const response = await fetchWithTimeout(`${BASE_URL}/health`);
      expect(response.status).toBe(200);
      
      const body = await response.json();
      expect(body.status).toBe('healthy');
      expect(body).toHaveProperty('timestamp');
      expect(body).toHaveProperty('uptime');
    });

    test('GET /health/ready returns ready status', async () => {
      const response = await fetchWithTimeout(`${BASE_URL}/health/ready`);
      expect(response.status).toBe(200);
      
      const body = await response.json();
      expect(body.status).toBe('ready');
    });

    test('GET /health/detailed returns detailed health info', async () => {
      const response = await fetchWithTimeout(`${BASE_URL}/health/detailed`);
      expect(response.status).toBe(200);
      
      const body = await response.json();
      expect(body.status).toBe('healthy');
      expect(body).toHaveProperty('memory');
      expect(body).toHaveProperty('checks');
      expect(body.checks.memory.status).toBe('pass');
    });
  });

  describe('API Endpoints', () => {
    test('GET / returns API information', async () => {
      const response = await fetchWithTimeout(`${BASE_URL}/`);
      expect(response.status).toBe(200);
      
      const body = await response.json();
      expect(body.name).toBe('Demo API');
      expect(body).toHaveProperty('version');
      expect(body).toHaveProperty('endpoints');
    });

    test('GET /api/items returns items list', async () => {
      const response = await fetchWithTimeout(`${BASE_URL}/api/items`);
      expect(response.status).toBe(200);
      
      const body = await response.json();
      expect(body).toHaveProperty('count');
      expect(body).toHaveProperty('items');
      expect(Array.isArray(body.items)).toBe(true);
    });

    test('POST /api/items creates a new item', async () => {
      const newItem = {
        name: `Smoke Test Item ${Date.now()}`,
        description: 'Created during smoke testing'
      };

      const response = await fetchWithTimeout(`${BASE_URL}/api/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });
      
      expect(response.status).toBe(201);
      
      const body = await response.json();
      expect(body).toHaveProperty('id');
      expect(body.name).toBe(newItem.name);
      expect(body.description).toBe(newItem.description);

      // Cleanup: Delete the created item
      await fetchWithTimeout(`${BASE_URL}/api/items/${body.id}`, {
        method: 'DELETE'
      });
    });
  });

  describe('Metrics Endpoint', () => {
    test('GET /metrics returns Prometheus metrics', async () => {
      const response = await fetchWithTimeout(`${BASE_URL}/metrics`);
      expect(response.status).toBe(200);
      
      const body = await response.text();
      expect(body).toContain('http_requests_total');
      expect(body).toContain('nodejs_version_info');
    });
  });

  describe('Error Handling', () => {
    test('GET /nonexistent returns 404', async () => {
      const response = await fetchWithTimeout(`${BASE_URL}/nonexistent`);
      expect(response.status).toBe(404);
      
      const body = await response.json();
      expect(body.error).toBe('Not Found');
    });

    test('POST /api/items without name returns 400', async () => {
      const response = await fetchWithTimeout(`${BASE_URL}/api/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: 'No name provided' })
      });
      
      expect(response.status).toBe(400);
      
      const body = await response.json();
      expect(body.error).toBe('Bad Request');
    });
  });

  describe('Performance Checks', () => {
    test('Health endpoint responds within 1 second', async () => {
      const start = Date.now();
      await fetchWithTimeout(`${BASE_URL}/health`, {}, 1000);
      const duration = Date.now() - start;
      
      expect(duration).toBeLessThan(1000);
    });

    test('Items endpoint responds within 2 seconds', async () => {
      const start = Date.now();
      await fetchWithTimeout(`${BASE_URL}/api/items`, {}, 2000);
      const duration = Date.now() - start;
      
      expect(duration).toBeLessThan(2000);
    });
  });
});

